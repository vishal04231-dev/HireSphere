import Notification from '../models/Notification.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * GET /api/notifications
 */
export const getMyNotifications = asyncHandler(async (req, res) => {
  const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));

  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).limit(limit),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  return res
    .status(200)
    .json(new ApiResponse(200, { notifications, unreadCount }, 'Notifications fetched'));
});

/**
 * PATCH /api/notifications/:id/read
 */
export const markNotificationRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user._id },
    { isRead: true },
    { new: true }
  );

  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }

  return res.status(200).json(new ApiResponse(200, notification, 'Notification marked as read'));
});

/**
 * PATCH /api/notifications/read-all
 */
export const markAllNotificationsRead = asyncHandler(async (req, res) => {
  const result = await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true }
  );

  return res
    .status(200)
    .json(
      new ApiResponse(200, { modifiedCount: result.modifiedCount }, 'All notifications marked as read')
    );
});
