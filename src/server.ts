import express from 'express';
import payload from 'payload';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

const start = async () => {
  // Initialize Payload
  await payload.init({
    secret: process.env.PAYLOAD_SECRET || 'fallback-secret',
    express: app,
    onInit: async () => {
      payload.logger.info(`Payload Admin URL: ${payload.getAdminURL()}`);
    },
  });

  // Start the Express Server
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, async () => {
    payload.logger.info(`Server listening on port ${PORT}`);
  });
};

start();
