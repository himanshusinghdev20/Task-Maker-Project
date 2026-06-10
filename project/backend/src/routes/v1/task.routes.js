const express = require('express');
const router = express.Router();
const { getTasks, getTask, createTask, updateTask, deleteTask, getTaskStats } = require('../../controllers/task.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { createTaskValidator, updateTaskValidator } = require('../../validators/task.validator');
const { validate } = require('../../middleware/validate.middleware');

// All task routes require authentication
router.use(authenticate);

router.get('/stats', getTaskStats);
router.get('/', getTasks);
router.get('/:id', getTask);
router.post('/', createTaskValidator, validate, createTask);
router.put('/:id', updateTaskValidator, validate, updateTask);
router.patch('/:id', updateTaskValidator, validate, updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
