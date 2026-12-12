import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { sendResponse } from '../utils/apiResponse.js';

const signToken = (userId) => {
  const secret = process.env.JWT_SECRET || 'cloudpulse_dev_secret_change_in_production';
  const expiresIn = process.env.JWT_EXPIRES_IN || '7d';
  return jwt.sign({ id: userId }, secret, { expiresIn });
};

const formatUserPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
});

/**
 * POST /api/auth/register
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    name,
    email,
    password,
    role: role || 'engineer',
  });

  const token = signToken(user._id);

  return sendResponse(res, {
    statusCode: 201,
    message: 'Account registered successfully',
    data: {
      token,
      user: formatUserPayload(user),
    },
  });
});

/**
 * POST /api/auth/login
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user._id);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Logged in successfully',
    data: {
      token,
      user: formatUserPayload(user),
    },
  });
});

/**
 * POST /api/auth/demo
 * Ensures a demo evaluator account exists and returns a valid JWT without requiring manual registration.
 */
export const demoLogin = asyncHandler(async (_req, res) => {
  const demoEmail = 'demo@cloudpulse.dev';
  let user = await User.findOne({ email: demoEmail });

  if (!user) {
    user = await User.create({
      name: 'Alex Rivera (SRE Demo)',
      email: demoEmail,
      password: 'DemoPassword123!',
      role: 'lead',
    });
  }

  const token = signToken(user._id);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Demo session started',
    data: {
      token,
      user: formatUserPayload(user),
    },
  });
});

/**
 * GET /api/auth/me
 */
export const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, {
    statusCode: 200,
    message: 'Current user fetched',
    data: {
      user: formatUserPayload(req.user),
    },
  });
});
