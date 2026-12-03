import Feedback from '../models/Feedback.model.js';
import Interview from '../models/Interview.model.js';
import Application from '../models/Application.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * POST /api/feedback
 * Recruiter submits 100-pt interview evaluation scorecard.
 */
export const submitFeedback = asyncHandler(async (req, res) => {
  const { interviewId, scores, remarks = '', recommendation } = req.body;

  const interview = await Interview.findById(interviewId).populate('job', 'postedBy');
  if (!interview) {
    throw new ApiError(404, 'Interview not found');
  }

  if (interview.job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: You are not authorized to evaluate this interview');
  }

  const existing = await Feedback.findOne({
    interview: interview._id,
    interviewer: req.user._id,
  });
  if (existing) {
    throw new ApiError(409, 'You have already submitted a scorecard for this interview round');
  }

  const feedback = await Feedback.create({
    interview: interview._id,
    application: interview.application,
    interviewer: req.user._id,
    scores,
    remarks,
    recommendation,
  });

  if (interview.status !== 'Completed') {
    interview.status = 'Completed';
    await interview.save();
  }

  await feedback.populate('interviewer', 'name email');
  return res.status(201).json(new ApiResponse(201, feedback, 'Interview scorecard submitted'));
});

/**
 * GET /api/feedback/application/:appId
 * Recruiter views all evaluation scorecards for an application.
 */
export const getFeedbackByApplication = asyncHandler(async (req, res) => {
  const application = await Application.findById(req.params.appId).populate('job', 'postedBy');
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: Only the job owner can view evaluation scorecards');
  }

  const feedbacks = await Feedback.find({ application: application._id })
    .populate('interview', 'roundNumber roundTitle scheduledAt interviewType status')
    .populate('interviewer', 'name email')
    .sort({ createdAt: 1 });

  return res.status(200).json(new ApiResponse(200, feedbacks, 'Application scorecards fetched'));
});
