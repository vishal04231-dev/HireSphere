import CandidateProfile from '../models/CandidateProfile.model.js';
import SavedJob from '../models/SavedJob.model.js';
import Job from '../models/Job.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

/**
 * GET /api/candidates/profile
 */
export const getCandidateProfile = asyncHandler(async (req, res) => {
  let profile = await CandidateProfile.findOne({ user: req.user._id }).populate(
    'user',
    'name email avatar role isActive'
  );

  if (!profile) {
    profile = await CandidateProfile.create({ user: req.user._id });
    profile = await profile.populate('user', 'name email avatar role isActive');
  }

  return res.status(200).json(new ApiResponse(200, profile, 'Candidate profile fetched'));
});

/**
 * PUT /api/candidates/profile
 */
export const updateCandidateProfile = asyncHandler(async (req, res) => {
  const {
    name,
    headline,
    phone,
    location,
    bio,
    skills,
    experience,
    education,
    certifications,
    projects,
    socialLinks,
  } = req.body;

  if (name) {
    await User.findByIdAndUpdate(req.user._id, { name: name.trim() });
  }

  let profile = await CandidateProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ user: req.user._id });
  }

  if (headline !== undefined) profile.headline = headline;
  if (phone !== undefined) profile.phone = phone;
  if (location !== undefined) profile.location = location;
  if (bio !== undefined) profile.bio = bio;
  if (skills !== undefined) profile.skills = skills;
  if (experience !== undefined) profile.experience = experience;
  if (education !== undefined) profile.education = education;
  if (certifications !== undefined) profile.certifications = certifications;
  if (projects !== undefined) profile.projects = projects;
  if (socialLinks !== undefined) {
    profile.socialLinks = {
      linkedin: socialLinks.linkedin ?? profile.socialLinks?.linkedin ?? '',
      github: socialLinks.github ?? profile.socialLinks?.github ?? '',
      portfolio: socialLinks.portfolio ?? profile.socialLinks?.portfolio ?? '',
    };
  }

  await profile.save();
  await profile.populate('user', 'name email avatar role isActive');

  return res.status(200).json(new ApiResponse(200, profile, 'Profile updated successfully'));
});

/**
 * POST /api/candidates/resume
 */
export const uploadCandidateResume = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload a PDF resume file (max 5MB)');
  }

  let profile = await CandidateProfile.findOne({ user: req.user._id });
  if (!profile) {
    profile = new CandidateProfile({ user: req.user._id });
  }

  const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
    folder: 'resumes',
    resourceType: 'raw',
  });

  if (profile.resume?.publicId) {
    await deleteFromCloudinary(profile.resume.publicId, 'raw');
  }

  profile.resume = {
    url: uploaded.url,
    publicId: uploaded.publicId,
    originalName: req.file.originalname,
    uploadedAt: new Date(),
  };

  await profile.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      { resume: profile.resume, completionPercentage: profile.completionPercentage },
      'Resume uploaded successfully'
    )
  );
});

/**
 * POST /api/candidates/saved-jobs/:jobId
 */
export const toggleSavedJob = asyncHandler(async (req, res) => {
  const { jobId } = req.params;
  const job = await Job.findById(jobId);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const existing = await SavedJob.findOne({ candidate: req.user._id, job: jobId });
  if (existing) {
    await existing.deleteOne();
    return res
      .status(200)
      .json(new ApiResponse(200, { saved: false, jobId }, 'Job removed from saved list'));
  }

  await SavedJob.create({ candidate: req.user._id, job: jobId });
  return res.status(201).json(new ApiResponse(201, { saved: true, jobId }, 'Job saved to wishlist'));
});

/**
 * GET /api/candidates/saved-jobs
 */
export const getSavedJobs = asyncHandler(async (req, res) => {
  const saved = await SavedJob.find({ candidate: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'job',
      populate: { path: 'company', select: 'name logo location industry verificationStatus' },
    });

  const validSaved = saved.filter((item) => item.job !== null);
  return res.status(200).json(new ApiResponse(200, validSaved, 'Saved jobs fetched'));
});
