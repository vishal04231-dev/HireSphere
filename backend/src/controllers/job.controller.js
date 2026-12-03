import Job from '../models/Job.model.js';
import Company from '../models/Company.model.js';
import CandidateProfile from '../models/CandidateProfile.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { calculateSkillMatch } from '../services/skillMatch.service.js';

/**
 * POST /api/jobs
 * Recruiter creates a job only if their company is admin-approved.
 */
export const createJob = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    throw new ApiError(400, 'Please register your company profile before posting jobs');
  }

  if (company.verificationStatus !== 'approved') {
    throw new ApiError(
      403,
      `Company verification required. Current status: ${company.verificationStatus}`
    );
  }

  const {
    title,
    description,
    responsibilities,
    jobType,
    experienceLevel,
    location,
    salaryRange,
    requiredSkills,
    deadline,
    vacancyCount,
  } = req.body;

  const job = await Job.create({
    company: company._id,
    postedBy: req.user._id,
    title,
    description,
    responsibilities: responsibilities || [],
    jobType,
    experienceLevel,
    location,
    salaryRange: salaryRange || { min: 0, max: 0, currency: 'USD' },
    requiredSkills: requiredSkills || [],
    deadline,
    vacancyCount: vacancyCount || 1,
    status: 'open',
  });

  await job.populate('company', 'name logo location industry verificationStatus');
  return res.status(201).json(new ApiResponse(201, job, 'Job posted successfully'));
});

/**
 * GET /api/jobs
 * Public keyword search, multi-filter, sort, and pagination.
 */
export const getJobs = asyncHandler(async (req, res) => {
  const {
    search,
    q,
    location,
    jobType,
    experienceLevel,
    minSalary,
    maxSalary,
    company,
    sort = 'newest',
    page = 1,
    limit = 10,
  } = req.query;

  const filter = {
    status: 'open',
    deadline: { $gt: new Date() },
  };

  const keyword = (search || q || '').trim();
  if (keyword) {
    const regex = new RegExp(keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    const matchingCompanies = await Company.find({ name: regex }).select('_id');
    const companyIds = matchingCompanies.map((c) => c._id);

    filter.$or = [
      { title: regex },
      { description: regex },
      { requiredSkills: regex },
      ...(companyIds.length > 0 ? [{ company: { $in: companyIds } }] : []),
    ];
  }

  if (location && location.trim()) {
    filter.location = new RegExp(location.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  if (jobType) {
    const types = String(jobType)
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (types.length > 0) filter.jobType = { $in: types };
  }

  if (experienceLevel) {
    const levels = String(experienceLevel)
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);
    if (levels.length > 0) filter.experienceLevel = { $in: levels };
  }

  if (company) {
    filter.company = company;
  }

  if (minSalary) {
    filter['salaryRange.max'] = { $gte: Number(minSalary) };
  }
  if (maxSalary) {
    filter['salaryRange.min'] = { ...(filter['salaryRange.min'] || {}), $lte: Number(maxSalary) };
  }

  const sortOption =
    sort === 'salaryHighToLow' ? { 'salaryRange.max': -1, createdAt: -1 } : { createdAt: -1 };

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [jobs, total] = await Promise.all([
    Job.find(filter)
      .populate('company', 'name logo location industry verificationStatus')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Job.countDocuments(filter),
  ]);

  let candidateSkills = null;
  if (req.user?.role === 'candidate') {
    const profile = await CandidateProfile.findOne({ user: req.user._id }).select('skills').lean();
    candidateSkills = profile?.skills || [];
  }

  const enrichedJobs = candidateSkills
    ? jobs.map((job) => ({
        ...job,
        skillMatch: calculateSkillMatch(candidateSkills, job.requiredSkills),
      }))
    : jobs;

  return res.status(200).json(
    new ApiResponse(200, enrichedJobs, 'Jobs fetched successfully', {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum) || 1,
    })
  );
});

/**
 * GET /api/jobs/recruiter/my
 */
export const getMyRecruiterJobs = asyncHandler(async (req, res) => {
  const jobs = await Job.find({ postedBy: req.user._id })
    .populate('company', 'name logo verificationStatus')
    .sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, jobs, 'Recruiter jobs fetched'));
});

/**
 * GET /api/jobs/:id
 */
export const getJobById = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id)
    .populate('company', 'name logo description industry location website verificationStatus')
    .populate('postedBy', 'name email');

  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const jobObj = job.toObject();
  if (req.user?.role === 'candidate') {
    const profile = await CandidateProfile.findOne({ user: req.user._id }).select('skills').lean();
    jobObj.skillMatch = calculateSkillMatch(profile?.skills || [], job.requiredSkills);
  }

  return res.status(200).json(new ApiResponse(200, jobObj, 'Job details fetched'));
});

/**
 * PUT /api/jobs/:id
 */
export const updateJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  if (job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: You can only edit jobs you posted');
  }

  const allowedFields = [
    'title',
    'description',
    'responsibilities',
    'jobType',
    'experienceLevel',
    'location',
    'salaryRange',
    'requiredSkills',
    'deadline',
    'vacancyCount',
    'status',
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      job[field] = req.body[field];
    }
  }

  await job.save();
  await job.populate('company', 'name logo location industry verificationStatus');

  return res.status(200).json(new ApiResponse(200, job, 'Job updated successfully'));
});

/**
 * DELETE /api/jobs/:id
 */
export const deleteJob = asyncHandler(async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) {
    throw new ApiError(404, 'Job not found');
  }

  const isOwner = job.postedBy.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) {
    throw new ApiError(403, 'Forbidden: Not authorized to delete this job');
  }

  await job.deleteOne();
  return res.status(200).json(new ApiResponse(200, { _id: job._id }, 'Job deleted successfully'));
});
