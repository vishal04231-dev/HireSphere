import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';
import CandidateProfile from '../models/CandidateProfile.model.js';
import Company from '../models/Company.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendEmail } from '../services/email.service.js';
import { uploadBufferToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sanitizeUser = (userDoc) => ({
  _id: userDoc._id,
  name: userDoc.name,
  email: userDoc.email,
  role: userDoc.role,
  avatar: userDoc.avatar,
  isActive: userDoc.isActive,
  createdAt: userDoc.createdAt,
});

/**
 * POST /api/auth/register
 * Public registration for candidates and recruiters (admin cannot self-register).
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role = 'candidate' } = req.body;

  if (!['candidate', 'recruiter'].includes(role)) {
    throw new ApiError(400, 'Public registration only supports candidate or recruiter roles');
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const user = await User.create({ name, email, password, role });

  let profile = null;
  if (role === 'candidate') {
    profile = await CandidateProfile.create({ user: user._id });
  }

  const token = signToken(user);

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        token,
        user: sanitizeUser(user),
        profile,
      },
      'Account registered successfully'
    )
  );
});

/**
 * POST /api/auth/login
 * Authenticates user and returns signed JWT + user context.
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account suspended. Please contact platform support.');
  }

  const token = signToken(user);

  let profile = null;
  let company = null;
  if (user.role === 'candidate') {
    profile = await CandidateProfile.findOne({ user: user._id });
  } else if (user.role === 'recruiter') {
    company = await Company.findOne({ owner: user._id });
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        token,
        user: sanitizeUser(user),
        profile,
        company,
      },
      'Logged in successfully'
    )
  );
});

/**
 * GET /api/auth/me
 * Returns authenticated user along with role-specific profile or company.
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = req.user;
  let profile = null;
  let company = null;

  if (user.role === 'candidate') {
    profile = await CandidateProfile.findOne({ user: user._id });
  } else if (user.role === 'recruiter') {
    company = await Company.findOne({ owner: user._id });
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: sanitizeUser(user),
        profile,
        company,
      },
      'Current user fetched'
    )
  );
});

/**
 * POST /api/auth/forgot-password
 * Generates password reset token and emails reset link (or logs in dev).
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Return generic success response even if email doesn't exist to avoid enumeration
  if (!user) {
    return res
      .status(200)
      .json(new ApiResponse(200, null, 'If an account exists, a password reset link has been sent.'));
  }

  const rawToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').split(',')[0].trim();
  const resetUrl = `${clientUrl}/reset-password/${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'HireSphere — Password Reset Request',
    text: `You requested a password reset. Open this link within 15 minutes:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
    html: `<p>You requested a password reset for your HireSphere account.</p><p><a href="${resetUrl}">Reset Password</a> (valid for 15 minutes)</p>`,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, null, 'If an account exists, a password reset link has been sent.'));
});

/**
 * POST /api/auth/reset-password/:token
 * Verifies SHA-256 reset token and updates user password.
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpire');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token');
  }

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, null, 'Password has been reset successfully. You may now sign in.'));
});

/**
 * PATCH /api/auth/avatar
 * Uploads/replaces user avatar image via Cloudinary.
 */
export const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please upload an image file (jpeg, png, or webp)');
  }

  const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
    folder: 'avatars',
    resourceType: 'image',
  });

  if (req.user.avatar?.publicId) {
    await deleteFromCloudinary(req.user.avatar.publicId, 'image');
  }

  const updated = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: uploaded },
    { new: true }
  ).select('-password');

  return res.status(200).json(new ApiResponse(200, sanitizeUser(updated), 'Avatar updated'));
});
