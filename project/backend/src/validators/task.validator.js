const { body, query, param } = require('express-validator');

const createTaskValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description must be under 2000 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Status must be: todo, in_progress, completed, or cancelled'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be: low, medium, high, or urgent'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date')
    .toDate(),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
    .custom(tags => tags.every(t => typeof t === 'string' && t.length <= 50))
    .withMessage('Each tag must be a string under 50 characters')
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Title cannot be empty')
    .isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description must be under 2000 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Status must be: todo, in_progress, completed, or cancelled'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'urgent'])
    .withMessage('Priority must be: low, medium, high, or urgent'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date')
    .toDate(),

  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array')
];

module.exports = { createTaskValidator, updateTaskValidator };
