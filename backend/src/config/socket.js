import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { corsOriginValidator } from './cors.js';

let ioInstance = null;

/**
 * Initializes Socket.IO server with JWT handshake verification and user-specific rooms.
 * @param {import('http').Server} httpServer
 * @returns {Server}
 */
export const initSocket = (httpServer) => {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOriginValidator,
      credentials: true,
    },
  });

  ioInstance.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, '');

    if (!token) {
      return next(new Error('Authentication error: token required'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      return next();
    } catch {
      return next(new Error('Authentication error: invalid token'));
    }
  });

  ioInstance.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    socket.on('disconnect', () => {
      // Room cleanup is automatic on disconnect
    });
  });

  return ioInstance;
};

/**
 * Returns the active Socket.IO instance or null when running in test/CLI mode.
 * @returns {Server|null}
 */
export const getIO = () => ioInstance;

/**
 * Emits a real-time event to a specific user room if Socket.IO is initialized.
 * @param {string} userId
 * @param {string} event
 * @param {object} payload
 */
export const emitToUser = (userId, event, payload) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId.toString()}`).emit(event, payload);
};
