const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'TaskManager API',
    version: '1.0.0',
    description: 'Scalable REST API with JWT Authentication & Role-Based Access Control',
    contact: { name: 'API Support', email: 'support@taskmanager.com' }
  },
  servers: [
    { url: 'http://localhost:5000', description: 'Development Server' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Enter your JWT access token'
      }
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string', example: 'John Doe' },
          email: { type: 'string', format: 'email' },
          role: { type: 'string', enum: ['user', 'admin'] },
          isActive: { type: 'boolean' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Task: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          title: { type: 'string', example: 'Complete project documentation' },
          description: { type: 'string', example: 'Write comprehensive docs' },
          status: { type: 'string', enum: ['todo', 'in_progress', 'completed', 'cancelled'] },
          priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] },
          dueDate: { type: 'string', format: 'date-time' },
          tags: { type: 'array', items: { type: 'string' } },
          userId: { type: 'string', format: 'uuid' },
          createdAt: { type: 'string', format: 'date-time' }
        }
      },
      Error: {
        type: 'object',
        properties: {
          success: { type: 'boolean', example: false },
          message: { type: 'string' },
          timestamp: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  tags: [
    { name: 'Auth', description: 'Authentication endpoints' },
    { name: 'Tasks', description: 'Task CRUD operations' },
    { name: 'Users', description: 'User management (Admin only)' }
  ],
  paths: {
    '/api/v1/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new user',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                  name: { type: 'string', example: 'John Doe' },
                  email: { type: 'string', example: 'john@example.com' },
                  password: { type: 'string', example: 'Secure@1234' }
                }
              }
            }
          }
        },
        responses: {
          201: { description: 'User registered successfully' },
          409: { description: 'Email already exists' },
          422: { description: 'Validation error' }
        }
      }
    },
    '/api/v1/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login with email and password',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string', example: 'john@example.com' },
                  password: { type: 'string', example: 'Secure@1234' }
                }
              }
            }
          }
        },
        responses: {
          200: { description: 'Login successful, returns tokens' },
          401: { description: 'Invalid credentials' }
        }
      }
    },
    '/api/v1/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user profile',
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'User profile returned' },
          401: { description: 'Unauthorized' }
        }
      }
    },
    '/api/v1/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['refreshToken'],
                properties: { refreshToken: { type: 'string' } }
              }
            }
          }
        },
        responses: { 200: { description: 'New tokens returned' } }
      }
    },
    '/api/v1/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout (invalidates tokens)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Logged out' } }
      }
    },
    '/api/v1/tasks': {
      get: {
        tags: ['Tasks'],
        summary: 'Get all tasks (paginated, filterable)',
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10 } },
          { name: 'status', in: 'query', schema: { type: 'string', enum: ['todo', 'in_progress', 'completed', 'cancelled'] } },
          { name: 'priority', in: 'query', schema: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'] } },
          { name: 'search', in: 'query', schema: { type: 'string' } }
        ],
        responses: { 200: { description: 'Tasks returned' } }
      },
      post: {
        tags: ['Tasks'],
        summary: 'Create a new task',
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['title'],
                properties: {
                  title: { type: 'string', example: 'Complete API docs' },
                  description: { type: 'string' },
                  status: { type: 'string', enum: ['todo', 'in_progress', 'completed', 'cancelled'], default: 'todo' },
                  priority: { type: 'string', enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
                  dueDate: { type: 'string', format: 'date-time' },
                  tags: { type: 'array', items: { type: 'string' } }
                }
              }
            }
          }
        },
        responses: { 201: { description: 'Task created' } }
      }
    },
    '/api/v1/tasks/stats': {
      get: {
        tags: ['Tasks'],
        summary: 'Get task statistics',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Stats returned' } }
      }
    },
    '/api/v1/tasks/{id}': {
      get: {
        tags: ['Tasks'],
        summary: 'Get task by ID',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Task returned' }, 404: { description: 'Not found' } }
      },
      put: {
        tags: ['Tasks'],
        summary: 'Update a task',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  title: { type: 'string' },
                  description: { type: 'string' },
                  status: { type: 'string' },
                  priority: { type: 'string' }
                }
              }
            }
          }
        },
        responses: { 200: { description: 'Task updated' } }
      },
      delete: {
        tags: ['Tasks'],
        summary: 'Delete a task',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        responses: { 200: { description: 'Task deleted' }, 404: { description: 'Not found' } }
      }
    },
    '/api/v1/users': {
      get: {
        tags: ['Users'],
        summary: 'Get all users (Admin only)',
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: 'Users returned' }, 403: { description: 'Forbidden' } }
      }
    },
    '/api/v1/users/{id}/role': {
      patch: {
        tags: ['Users'],
        summary: 'Update user role (Admin only)',
        security: [{ bearerAuth: [] }],
        parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
        requestBody: {
          content: {
            'application/json': {
              schema: { type: 'object', properties: { role: { type: 'string', enum: ['user', 'admin'] } } }
            }
          }
        },
        responses: { 200: { description: 'Role updated' } }
      }
    }
  }
};

module.exports = swaggerDocument;
