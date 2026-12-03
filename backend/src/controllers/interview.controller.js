import Interview from '../models/Interview.model.js';
import Application from '../models/Application.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createAndEmitNotification } from '../services/notification.service.js';

/**
 * POST /api/interviews
 * Recruiter schedules an interview round & moves application status to "Interview Scheduled".
 */
export const scheduleInterview = asyncHandler(async (req, res) => {
  const {
    applicationId,
    roundNumber,
    roundTitle,
    scheduledAt,
    durationMinutes = 45,
    interviewType,
    meetingLinkOrLocation,
  } = req.body;

  const application = await Application.findById(applicationId).populate('job', 'title postedBy');
  if (!application) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.job.postedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: Only the job owner can schedule interviews');
  }

  const existingCount = await Interview.countDocuments({ application: application._id });

  const interview = await Interview.create({
    application: application._id,
    job: application.job._id,
    candidate: application.candidate,
    scheduledBy: req.user._id,
    roundNumber: roundNumber || existingCount + 1,
    roundTitle,
    scheduledAt,
    durationMinutes,
    interviewType,
    meetingLinkOrLocation,
    status: 'Scheduled',
  });

  if (application.status !== 'Interview Scheduled') {
    application.status = 'Interview Scheduled';
    application.statusHistory.push({
      status: 'Interview Scheduled',
      changedBy: req.user._id,
      changedAt: new Date(),
      note: `Scheduled ${roundTitle}`,
    });
    await application.save();
  }

  await createAndEmitNotification({
    recipient: application.candidate,
    type: 'INTERVIEW_SCHEDULED',
    title: 'Interview Scheduled',
    message: `${roundTitle} for ${application.job.title} scheduled on ${new Date(
      scheduledAt
    ).toLocaleString()}.`,
    link: '/candidate/interviews',
  });

  return res.status(201).json(new ApiResponse(201, interview, 'Interview scheduled successfully'));
});

/**
 * GET /api/interviews/my
 * Lists upcoming & past interviews for the logged-in candidate or recruiter.
 */
export const getMyInterviews = asyncHandler(async (req, res) => {
  const filter =
    req.user.role === 'candidate' ? { candidate: req.user._id } : { scheduledBy: req.user._id };

  const interviews = await Interview.find(filter)
    .populate('job', 'title location jobType')
    .populate('candidate', 'name email avatar')
    .populate('scheduledBy', 'name email')
    .populate({
      path: 'application',
      select: 'status skillMatch company resume',
      populate: { path: 'company', select: 'name logo' },
    })
    .sort({ scheduledAt: 1 });

  return res.status(200).json(new ApiResponse(200, interviews, 'Interviews fetched'));
});

/**
 * PATCH /api/interviews/:id
 * Recruiter reschedules, completes, or cancels an interview.
 */
export const updateInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findById(req.params.id).populate('job', 'title');
  if (!interview) {
    throw new ApiError(404, 'Interview not found');
  }

  if (interview.scheduledBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Forbidden: Only the scheduling recruiter can modify this interview');
  }

  const { scheduledAt, durationMinutes, interviewType, meetingLinkOrLocation, status, roundTitle } =
    req.body;

  const wasRescheduled =
    scheduledAt && new Date(scheduledAt).getTime() !== new Date(interview.scheduledAt).getTime();

  if (scheduledAt !== undefined) interview.scheduledAt = scheduledAt;
  if (durationMinutes !== undefined) interview.durationMinutes = durationMinutes;
  if (interviewType !== undefined) interview.interviewType = interviewType;
  if (meetingLinkOrLocation !== undefined) interview.meetingLinkOrLocation = meetingLinkOrLocation;
  if (roundTitle !== undefined) interview.roundTitle = roundTitle;

  if (status !== undefined) {
    interview.status = status;
  } else if (wasRescheduled) {
    interview.status = 'Rescheduled';
  }

  await interview.save();

  await createAndEmitNotification({
    recipient: interview.candidate,
    type: 'INTERVIEW_UPDATED',
    title: `Interview ${interview.status}`,
    message: `${interview.roundTitle} for ${interview.job.title} is now ${interview.status.toLowerCase()}.`,
    link: '/candidate/interviews',
  });

  return res.status(200).json(new ApiResponse(200, interview, 'Interview updated successfully'));
});
