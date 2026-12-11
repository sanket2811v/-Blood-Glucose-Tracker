import http from 'node:http';
import env from './config/env.js';
import { createApp } from './app.js';

async function startServer() {
  const httpServer = http.createServer();
  const app = await createApp(httpServer);

  httpServer.on('request', app);

  httpServer.on('error', (error) => {
    console.error('Server startup error:', error);
    process.exit(1);
  });

  httpServer.listen(env.port, () => {
    console.log(
      `Sweety full-stack server running in ${env.nodeEnv} mode on http://localhost:${env.port}`
    );
  });

  const shutdown = (signal) => {
    console.log(`\nReceived ${signal}. Shutting down gracefully...`);
    httpServer.close(() => {
      console.log('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('unhandledRejection', (reason) => {
    console.error('Unhandled Promise Rejection:', reason);
    httpServer.close(() => {
      process.exit(1);
    });
  });
}

startServer().catch((error) => {
  console.error('Failed to start Sweety server:', error);
  process.exit(1);
});
