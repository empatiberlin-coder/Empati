const mongoose = require('mongoose');
const app = require('./app');
const config = require('./config');

async function startServer() {
  try {
    await mongoose.connect(config.mongoUri);

    const server = app.listen(config.port, () => {
      console.log(`Anonymous auth service is running on port ${config.port}`);
    });

    const gracefulShutdown = async () => {
      await mongoose.connection.close();
      server.close(() => process.exit(0));
    };

    process.on('SIGINT', gracefulShutdown);
    process.on('SIGTERM', gracefulShutdown);
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
