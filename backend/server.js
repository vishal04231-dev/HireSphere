import http from 'http';
import dotenv from 'dotenv';
import app from './src/app.js';
import connectDB from './src/config/db.js';
import { configureCloudinary } from './src/config/cloudinary.js';
import { initSocket } from './src/config/socket.js';
import { ensureAdminSeeded } from './src/services/seedAdmin.service.js';

dotenv.config();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminSeeded();
    configureCloudinary();

    const httpServer = http.createServer(app);
    initSocket(httpServer);

    httpServer.listen(PORT, () => {
      console.log(`HireSphere API + Socket.IO server running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start HireSphere backend:', error.message);
    process.exit(1);
  }
};

startServer();
