import { randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { extractTokenFromRequest } from '../middleware/authMiddleware.js';
import User from '../models/User.js';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  return {
    id: user._id.toString(),
    fullName: user.fullName,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function getTrimmedString(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function getAuthCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: env.cookieMaxAgeMs,
  };
}

function getCsrfCookieOptions() {
  return {
    httpOnly: false,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
    maxAge: env.cookieMaxAgeMs,
  };
}

export async function register(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const fullName = getTrimmedString(body.fullName);
    const email = getTrimmedString(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const confirmPassword =
      typeof body.confirmPassword === 'string' ? body.confirmPassword : '';

    const errors = {};

    if (!fullName) {
      errors.fullName = 'Full name is required.';
    }
    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (body.password !== undefined && typeof body.password !== 'string') {
      errors.password = 'Invalid password input.';
    } else if (!password.trim()) {
      errors.password = 'Password is required.';
    }
    if (body.confirmPassword !== undefined && typeof body.confirmPassword !== 'string') {
      errors.confirmPassword = 'Invalid confirm password input.';
    } else if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Please confirm your password.';
    } else if (password && password !== confirmPassword) {
      errors.confirmPassword = 'Passwords do not match.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted registration errors.',
        errors,
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address is already registered.',
        errors: {
          email: 'This email address is already registered.',
        },
      });
    }

    const createdUser = await User.create({
      fullName,
      email,
      password,
    });

    return res.status(201).json({
      success: true,
      message: 'User registered successfully.',
      data: {
        user: sanitizeUser(createdUser),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const email = getTrimmedString(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    const errors = {};

    if (!email) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password.trim()) {
      errors.password = 'Password is required.';
    }

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
        errors,
      });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const token = jwt.sign(
      {
        userId: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
        tokenVersion: user.tokenVersion ?? 0,
      },
      env.jwtSecret,
      { expiresIn: env.jwtExpiresIn }
    );

    const csrfToken = randomBytes(24).toString('hex');

    res.cookie(env.cookieName, token, getAuthCookieOptions());
    res.cookie(env.csrfCookieName, csrfToken, getCsrfCookieOptions());

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        token,
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.userId).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully.',
      data: {
        user: sanitizeUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res, next) {
  try {
    const token = extractTokenFromRequest(req);
    if (token) {
      try {
        const decoded = jwt.verify(token, env.jwtSecret);
        await User.findByIdAndUpdate(decoded.userId, { $inc: { tokenVersion: 1 } });
      } catch {
        // Still clear cookies even if token is already expired or invalid
      }
    }

    const { maxAge: _authMaxAge, ...clearAuthOptions } = getAuthCookieOptions();
    const { maxAge: _csrfMaxAge, ...clearCsrfOptions } = getCsrfCookieOptions();

    res.clearCookie(env.cookieName, clearAuthOptions);
    res.clearCookie(env.csrfCookieName, clearCsrfOptions);

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    return next(error);
  }
}
