const User = require('../models/user.model');
const logger = require('./logger');

const seedAdmin = async () => {
  try {
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      await User.create({
        name: 'Admin User',
        email: 'admin@taskmanager.com',
        password: 'Admin@1234',
        role: 'admin'
      });
      logger.info('Default admin created: admin@taskmanager.com / Admin@1234');
    }
  } catch (error) {
    logger.error('Seeder error:', error.message);
  }
};

module.exports = { seedAdmin };
