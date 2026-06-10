const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser } = require('../../controllers/user.controller');
const { authenticate, authorize } = require('../../middleware/auth.middleware');
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate.middleware');

// All user management routes require authentication + admin role
router.use(authenticate);
router.use(authorize('admin'));

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.patch('/:id/role', [
  body('role').isIn(['user', 'admin']).withMessage('Role must be user or admin')
], validate, updateUserRole);
router.patch('/:id/toggle-status', toggleUserStatus);
router.delete('/:id', deleteUser);

module.exports = router;
