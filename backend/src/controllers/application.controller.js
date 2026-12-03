import Application from '../models/Application.model.js';
import Job from '../models/Job.model.js';
import CandidateProfile from '../models/CandidateProfile.model.js';
import Company from '../models/Company.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { calculateSkillMatch } from '../services/skillMatch.service.js';
import { uploadBufferToCloudinary } from '../services/cloudinary.service.js';
import { createAndEmitNotification } from '../services/notification.service.js';
import { generateOfferLetterBuffer } from '../services/pdf.service.js';

/**
 * POST /api/applications
 * Candidate applies using saved profile resume or newly uploaded PDF.
 */
export const applyToJob = asyncHandler(async (req, res) => {
  const { jobId, coverNote = '' } = req.body;

  const job = await Job.findById(jobId).populate('company', 'name');
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (job.status !== 'open' || new Date(job.deadline) <= new Date()) {
    throw new ApiError(400, 'This job is no longer accepting applications');
  }

  const existingApplication = await Application.findOne({
    job: job._id,
    candidate: req.user._id,
  });
  if (existingApplication) {
    throw new ApiError(409, 'You have already applied to this job.');
  }

  const profile = await CandidateProfile.findOne({ user: req.user._id });

  let resumePayload = null;
  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'application-resumes',
      resourceType: 'raw',
    });
    resumePayload = {
      url: uploaded.url,
      publicId: uploaded.publicId,
      originalName: req.file.originalname,
    };
  } else if (profile?.resume?.url) {
    resumePayload = {
      url: profile.resume.url,
      publicId: profile.resume.publicId || '',
      originalName: profile.resume.originalName || 'Profile_Resume.pdf',
    };
  } else {
    throw new ApiError(400, 'Please upload a PDF resume or save one in your profile before applying');
  }

  const skillMatch = calculateSkillMatch(profile?.skills || [], job.requiredSkills);

  const application = await Application.create({
    job: job._id,
    candidate: req.user._id,
    company: job.company._id || job.company,
    resume: resumePayload,
    coverNote,
    skillMatch,
    status: 'Applied',
  });

  await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

  await createAndEmitNotification({
    recipient: job.postedBy,
    type: 'APPLICATION_STATUS',
    title: 'New Application Received',
    message: `${req.user.name} applied for ${job.title} (${skillMatch.percentage}% skill match).`,
    link: `/recruiter/jobs/${job._id}/applicants`,
  });

  return res.status(201).json(new ApiResponse(201, application, 'Application submitted successfully'));
});

/**
 * GET /api/applications/my
 * Candidate fetches their applications (recruiterNotes strictly excluded).
 */
export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await Application.find({ candidate: req.user._id })
    .select('-recruiterNotes')
    .populate({
      path: 'job',
      select: 'title jobType experienceLevel location salaryRange status deadline',
    })
    .populate('company', 'name logo location')
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, applications, 'My applications fetched'));
});

/**
 * GET /api/applications/job/:jobId
 * Recruiter views applicants for their job with filtering by status, skill, and minMatch.
 */
export const getJobApplications = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const { status, skill, minMatch, search } = req.query;

  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: You can only inspect applicants for your own jobs');
  }

  const filter = { job: job._id };
  if (status && status !== 'all') {
    filter.status = status;
  }
  if (minMatch) {
    filter['skillMatch.percentage'] = { $gte: Number(minMatch) };
  }
  if (skill && skill.trim()) {
    filter['skillMatch.matchedSkills'] = skill.trim().toLowerCase();
  }

  const applications = await Application.find(filter)
    .populate('candidate', 'name email avatar')
    .populate('recruiterNotes.author', 'name')
    .sort({ 'skillMatch.percentage': -1, createdAt: -1 })
    .lean();

  // Enrich with candidate profile summary (skills, experience years/headline, links)
  const candidateIds = applications.map((a) => a.candidate?._id).filter(Boolean);
  const profiles = await CandidateProfile.find({ user: { $in: candidateIds } })
    .select('user headline location skills experience socialLinks completionPercentage')
    .lean();
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  let result = applications.map((app) => ({
    ...app,
    candidateProfile: profileMap.get(app.candidate?._id?.toString()) || null,
  }));

  if (search && search.trim()) {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (app) =>
        app.candidate?.name?.toLowerCase().includes(term) ||
        app.candidate?.email?.toLowerCase().includes(term) ||
        app.candidateProfile?.headline?.toLowerCase().includes(term)
    );
  }

  return res.status(200).json(new ApiResponse(200, result, 'Job applicants fetched'));
});

/**
 * PATCH /api/applications/:id/status
 */
export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { status, note = '' } = req.body;

  const application = await Application.findById(req.params.id).populate('job', 'title postedBy');
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: Only the job owner can update application status');
  }

  application.status = status;
  application.statusHistory.push({
    status,
    changedBy: req.user._id,
    changedAt: new Date(),
    note,
  });

  await application.save();

  await createAndEmitNotification({
    recipient: application.candidate,
    type: status === 'Selected' ? 'OFFER_SELECTED' : 'APPLICATION_STATUS',
    title: status === 'Selected' ? 'Offer Extended!' : 'Application Status Updated',
    message: `Your application for ${application.job.title} moved to "${status}".`,
    link: '/candidate/applications',
  });

  return res.status(200).json(new ApiResponse(200, application, 'Application status updated'));
});

/**
 * POST /api/applications/:id/notes
 */
export const addRecruiterNote = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id).populate('job', 'postedBy');
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: Only the job owner can add recruiter notes');
  }

  application.recruiterNotes.push({
    author: req.user._id,
    note: req.body.note,
    createdAt: new Date(),
  });

  await application.save();
  await application.populate('recruiterNotes.author', 'name');

  return res
    .status(201)
    .json(new ApiResponse(201, application.recruiterNotes, 'Recruiter note added'));
});

/**
 * GET /api/applications/:id/offer-letter
 * Streams PDF offer letter when application.status === "Selected".
 */
export const downloadOfferLetter = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.id)
    .populate('candidate', 'name email')
    .populate('job', 'title jobType salaryRange postedBy')
    .populate('company', 'name location');

  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  const isCandidate = application.candidate._id.toString() === req.user._id.toString();
  const isRecruiter = application.job.postedBy.toString() === req.user._id.toString();
  if (!isCandidate && !isRecruiter) {
    throw new ApiError(403, 'Forbidden: Not authorized to access this offer letter');
  }

  if (application.status !== 'Selected') {
    throw new ApiError(400, 'Offer letter is only available for Selected applications');
  }

  const pdfBuffer = await generateOfferLetterBuffer({
    candidateName: application.candidate.name,
    candidateEmail: application.candidate.email,
    companyName: application.company.name,
    companyLocation: application.company.location,
    jobTitle: application.job.title,
    jobType: application.job.jobType,
    salaryRange: application.job.salaryRange,
    offerDate: application.updatedAt || new Date(),
    applicationId: application._id,
  });

  const safeName = application.candidate.name.replace(/[^a-z0-9]/gi, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="HireSphere_Offer_${safeName}.pdf"`);
  return res.status(200).send(pdfBuffer);
});
