const User = require('../models/user.model');
const Task = require('../models/task.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response.util');

const getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    if (search) {
      const { Op } = require('sequelize');
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      attributes: { exclude: ['password', 'refreshToken'] },
      order: [['createdAt', 'DESC']]
    });

    return paginatedResponse(res, rows, count, page, limit, 'Users fetched successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to fetch users.', 500);
  }
};

const getUserById = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password', 'refreshToken'] },
      include: [{ model: Task, as: 'tasks', limit: 5, order: [['createdAt', 'DESC']] }]
    });

    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    return successResponse(res, user, 'User fetched successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to fetch user.', 500);
  }
};

const updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    
    if (!['user', 'admin'].includes(role)) {
      return errorResponse(res, 'Invalid role. Must be user or admin.', 400);
    }

    const user = await User.findByPk(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    // Prevent self-demotion
    if (user.id === req.user.id) {
      return errorResponse(res, 'You cannot change your own role.', 400);
    }

    await user.update({ role });
    return successResponse(res, user.toSafeJSON(), 'User role updated');
  } catch (error) {
    return errorResponse(res, 'Failed to update role.', 500);
  }
};

const toggleUserStatus = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    if (user.id === req.user.id) {
      return errorResponse(res, 'You cannot deactivate your own account.', 400);
    }

    await user.update({ isActive: !user.isActive });
    return successResponse(res, user.toSafeJSON(), `User ${user.isActive ? 'activated' : 'deactivated'} successfully`);
  } catch (error) {
    return errorResponse(res, 'Failed to toggle user status.', 500);
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return errorResponse(res, 'User not found.', 404);
    }

    if (user.id === req.user.id) {
      return errorResponse(res, 'You cannot delete your own account.', 400);
    }

    await Task.destroy({ where: { userId: user.id } });
    await user.destroy();
    return successResponse(res, null, 'User deleted successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to delete user.', 500);
  }
};

module.exports = { getAllUsers, getUserById, updateUserRole, toggleUserStatus, deleteUser };
