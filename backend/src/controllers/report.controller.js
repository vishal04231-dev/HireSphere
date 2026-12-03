import Report from '../models/Report.model.js';
import Job from '../models/Job.model.js';
import User from '../models/User.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * POST /api/reports
 * Any authenticated user can report a suspicious Job or User account.
 */
export const createReport = asyncHandler(async (req, res) => {
  const { targetType, targetId, reason } = req.body;

  if (targetType === 'User' && targetId === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot report your own account');
  }

  const TargetModel = targetType === 'Job' ? Job : User;
  const targetExists = await TargetModel.exists({ _id: targetId });
  if (!targetExists) {
    throw new ApiError(404, `${targetType} target not found`);
  }

  const existingOpen = await Report.findOne({
    reporter: req.user._id,
    targetType,
    targetId,
    status: 'open',
  });
  if (existingOpen) {
    throw new ApiError(409, 'You already have an open report for this item');
  }

  const report = await Report.create({
    reporter: req.user._id,
    targetType,
    targetId,
    reason,
    status: 'open',
  });

  return res.status(201).json(new ApiResponse(201, report, 'Report submitted for moderation'));
});
