const { Op } = require('sequelize');
const Task = require('../models/task.model');
const User = require('../models/user.model');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/response.util');
const logger = require('../utils/logger');

const getTasks = async (req, res) => {
  try {
    const {
      page = 1, limit = 10,
      status, priority, search,
      sortBy = 'createdAt', order = 'DESC'
    } = req.query;

    const offset = (parseInt(page) - 1) * parseInt(limit);
    const where = {};

    // Admin sees all tasks, users see only their own
    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (search) {
      where[Op.or] = [
        { title: { [Op.like]: `%${search}%` } },
        { description: { [Op.like]: `%${search}%` } }
      ];
    }

    const validSortFields = ['createdAt', 'updatedAt', 'title', 'priority', 'dueDate', 'status'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'createdAt';
    const sortOrder = ['ASC', 'DESC'].includes(order.toUpperCase()) ? order.toUpperCase() : 'DESC';

    const { count, rows } = await Task.findAndCountAll({
      where,
      limit: parseInt(limit),
      offset,
      order: [[sortField, sortOrder]],
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }]
    });

    return paginatedResponse(res, rows, count, page, limit, 'Tasks fetched successfully');
  } catch (error) {
    logger.error('Get tasks error:', error);
    return errorResponse(res, 'Failed to fetch tasks.', 500);
  }
};

const getTask = async (req, res) => {
  try {
    const { id } = req.params;
    const where = { id };

    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    const task = await Task.findOne({
      where,
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }]
    });

    if (!task) {
      return errorResponse(res, 'Task not found.', 404);
    }

    return successResponse(res, task, 'Task fetched successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to fetch task.', 500);
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, tags } = req.body;

    const task = await Task.create({
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate,
      tags,
      userId: req.user.id
    });

    const taskWithOwner = await Task.findByPk(task.id, {
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }]
    });

    logger.info(`Task created: ${task.id} by user ${req.user.id}`);
    return successResponse(res, taskWithOwner, 'Task created successfully', 201);
  } catch (error) {
    logger.error('Create task error:', error);
    return errorResponse(res, 'Failed to create task.', 500);
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const where = { id };

    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    const task = await Task.findOne({ where });
    if (!task) {
      return errorResponse(res, 'Task not found.', 404);
    }

    const allowedFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tags'];
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    await task.update(updates);

    const updatedTask = await Task.findByPk(task.id, {
      include: [{ model: User, as: 'owner', attributes: ['id', 'name', 'email'] }]
    });

    return successResponse(res, updatedTask, 'Task updated successfully');
  } catch (error) {
    logger.error('Update task error:', error);
    return errorResponse(res, 'Failed to update task.', 500);
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const where = { id };

    if (req.user.role !== 'admin') {
      where.userId = req.user.id;
    }

    const task = await Task.findOne({ where });
    if (!task) {
      return errorResponse(res, 'Task not found.', 404);
    }

    await task.destroy();
    logger.info(`Task deleted: ${id} by user ${req.user.id}`);
    return successResponse(res, null, 'Task deleted successfully');
  } catch (error) {
    return errorResponse(res, 'Failed to delete task.', 500);
  }
};

const getTaskStats = async (req, res) => {
  try {
    const where = req.user.role !== 'admin' ? { userId: req.user.id } : {};

    const [todo, in_progress, completed, cancelled] = await Promise.all([
      Task.count({ where: { ...where, status: 'todo' } }),
      Task.count({ where: { ...where, status: 'in_progress' } }),
      Task.count({ where: { ...where, status: 'completed' } }),
      Task.count({ where: { ...where, status: 'cancelled' } })
    ]);

    const total = todo + in_progress + completed + cancelled;

    return successResponse(res, {
      total, todo, in_progress, completed, cancelled,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }, 'Task stats fetched');
  } catch (error) {
    return errorResponse(res, 'Failed to fetch stats.', 500);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats };
