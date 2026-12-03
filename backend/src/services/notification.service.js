import Notification from '../models/Notification.model.js';
import { emitToUser } from '../config/socket.js';

/**
 * Persists a notification in MongoDB and dispatches it in real time via Socket.IO.
 * @param {{ recipient: string|import('mongoose').Types.ObjectId, type?: string, title: string, message: string, link?: string }} params
 */
export const createAndEmitNotification = async ({
  recipient,
  type = 'SYSTEM',
  title,
  message,
  link = '',
}) => {
  if (!recipient) return null;

  const notification = await Notification.create({
    recipient,
    type,
    title,
    message,
    link,
  });

  emitToUser(recipient.toString(), 'notification:new', notification);
  return notification;
};
