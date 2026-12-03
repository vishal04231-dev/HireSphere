import Company from '../models/Company.model.js';
import Job from '../models/Job.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

/**
 * POST /api/companies
 * Recruiter registers their company (starts with verificationStatus: "pending").
 */
export const createCompany = asyncHandler(async (req, res) => {
  const existing = await Company.findOne({ owner: req.user._id });
  if (existing) {
    throw new ApiError(409, 'You have already registered a company profile');
  }

  let logo = { url: '', publicId: '' };
  if (req.file) {
    logo = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'company-logos',
      resourceType: 'image',
    });
  }

  const { name, description, industry, location, website } = req.body;

  const company = await Company.create({
    owner: req.user._id,
    name,
    description,
    industry,
    location,
    website: website || '',
    logo,
    verificationStatus: 'pending',
  });

  return res
    .status(201)
    .json(new ApiResponse(201, company, 'Company registered and submitted for admin verification'));
});

/**
 * GET /api/companies/my
 */
export const getMyCompany = asyncHandler(async (req, res) => {
  const company = await Company.findOne({ owner: req.user._id });
  if (!company) {
    return res.status(200).json(new ApiResponse(200, null, 'No company registered yet'));
  }
  return res.status(200).json(new ApiResponse(200, company, 'Company fetched'));
});

/**
 * PUT /api/companies/:id
 */
export const updateCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  if (company.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: You can only update your own company');
  }

  const { name, description, industry, location, website } = req.body;
  if (name !== undefined) company.name = name;
  if (description !== undefined) company.description = description;
  if (industry !== undefined) company.industry = industry;
  if (location !== undefined) company.location = location;
  if (website !== undefined) company.website = website;

  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'company-logos',
      resourceType: 'image',
    });
    if (company.logo?.publicId) {
      await deleteFromCloudinary(company.logo.publicId, 'image');
    }
    company.logo = uploaded;
  }

  await company.save();
  return res.status(200).json(new ApiResponse(200, company, 'Company updated successfully'));
});

/**
 * GET /api/companies/:id
 * Public company details + open jobs.
 */
export const getPublicCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id).select('-rejectionReason');
  if (!company) {
    throw new ApiError(404, 'Company not found');
  }

  const jobs = await Job.find({
    company: company._id,
    status: 'open',
    deadline: { $gt: new Date() },
  }).sort({ createdAt: -1 });

  return res.status(200).json(new ApiResponse(200, { company, jobs }, 'Company details fetched'));
});
