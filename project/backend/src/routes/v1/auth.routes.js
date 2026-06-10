const express = require('express');
const router = express.Router();
const { register, login, refreshToken, logout, getMe, changePassword } = require('../../controllers/auth.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { registerValidator, loginValidator, changePasswordValidator } = require('../../validators/auth.validator');
const { validate } = require('../../middleware/validate.middleware');

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', registerValidator, validate, register);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login and get tokens
 * @access  Public
 */
router.post('/login', loginValidator, validate, login);

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh', refreshToken);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout and invalidate tokens
 * @access  Private
 */
router.post('/logout', authenticate, logout);

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
router.get('/me', authenticate, getMe);

/**
 * @route   PATCH /api/v1/auth/change-password
 * @desc    Change password
 * @access  Private
 */
router.patch('/change-password', authenticate, changePasswordValidator, validate, changePassword);

module.exports = router;
