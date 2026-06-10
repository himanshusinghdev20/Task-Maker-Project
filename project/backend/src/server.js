require('dotenv').config();
const app = require('./app');
const { sequelize } = require('./config/database');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Sync database
    await sequelize.authenticate();
    logger.info('Database connection established successfully.');
    
    await sequelize.sync({ alter: true });
    logger.info('Database synced.');

    // Seed default admin if needed
    const { seedAdmin } = require('./utils/seeder');
    await seedAdmin();

    app.listen(PORT, () => {
      logger.info(`Server running on http://localhost:${PORT}`);
      logger.info(`API Docs available at http://localhost:${PORT}/api-docs`);
      logger.info(`Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    logger.error('Unable to start server:', error);
    process.exit(1);
  }
}

startServer();
