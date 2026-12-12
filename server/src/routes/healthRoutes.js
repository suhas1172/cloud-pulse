import { Router } from 'express';
import mongoose from 'mongoose';
import { sendResponse } from '../utils/apiResponse.js';

const router = Router();

router.get('/', (_req, res) => {
  const dbReady = mongoose.connection.readyState === 1;
  return sendResponse(res, {
    statusCode: 200,
    message: 'CloudPulse API is healthy',
    data: {
      status: 'ok',
      database: dbReady ? 'connected' : 'disconnected',
      uptimeSeconds: Math.floor(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

export default router;
