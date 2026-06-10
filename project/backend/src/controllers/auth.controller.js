const User = require('../models/user.model');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.util');
const { successResponse, errorResponse } = require('../utils/response.util');
const logger = require('../utils/logger');

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return errorResponse(res, 'Email already registered. Please login.', 409);
    }

    const user = await User.create({ name, email, password, role: 'user' });

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken({ id: user.id });

    await user.update({ refreshToken, lastLogin: new Date() });

    logger.info(`New user registered: ${email}`);

    return successResponse(res, {
      user: user.toSafeJSON(),
      accessToken,
      refreshToken
    }, 'Registration successful', 201);
  } catch (error) {
    logger.error('Register error:', error);
    return errorResponse(res, 'Registration failed. Please try again.', 500);
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    if (!user.isActive) {
      return errorResponse(res, 'Account is deactivated. Contact admin.', 403);
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return errorResponse(res, 'Invalid email or password.', 401);
    }

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(tokenPayload);
    const refreshToken = generateRefreshToken({ id: user.id });

    await user.update({ refreshToken, lastLogin: new Date() });

    logger.info(`User logged in: ${email}`);

    return successResponse(res, {
      user: user.toSafeJSON(),
      accessToken,
      refreshToken
    }, 'Login successful');
  } catch (error) {
    logger.error('Login error:', error);
    return errorResponse(res, 'Login failed. Please try again.', 500);
  }
};

const refreshToken = async (req, res) => {
  try {
    const { refreshToken: token } = req.body;

    if (!token) {
      return errorResponse(res, 'Refresh token required.', 401);
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(token);
    } catch {
      return errorResponse(res, 'Invalid or expired refresh token.', 401);
    }

    const user = await User.findByPk(decoded.id);
    if (!user || user.refreshToken !== token) {
      return errorResponse(res, 'Invalid refresh token.', 401);
    }

    const tokenPayload = { id: user.id, email: user.email, role: user.role };
    const newAccessToken = generateAccessToken(tokenPayload);
    const newRefreshToken = generateRefreshToken({ id: user.id });

    await user.update({ refreshToken: newRefreshToken });

    return successResponse(res, {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken
    }, 'Token refreshed');
  } catch (error) {
    return errorResponse(res, 'Token refresh failed.', 500);
  }
};

const logout = async (req, res) => {
  try {
    await req.user.update({ refreshToken: null });
    return successResponse(res, null, 'Logged out successfully');
  } catch (error) {
    return errorResponse(res, 'Logout failed.', 500);
  }
};

const getMe = async (req, res) => {
  return successResponse(res, req.user.toSafeJSON(), 'Profile fetched');
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = req.user;

    const isValid = await user.comparePassword(currentPassword);
    if (!isValid) {
      return errorResponse(res, 'Current password is incorrect.', 400);
    }

    await user.update({ password: newPassword });
    return successResponse(res, null, 'Password changed successfully');
  } catch (error) {
    return errorResponse(res, 'Password change failed.', 500);
  }
};

module.exports = { register, login, refreshToken, logout, getMe, changePassword };
