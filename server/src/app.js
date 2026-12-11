import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import env from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler } from './middleware/notFoundHandler.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientRoot = path.resolve(__dirname, '../../client');
const clientDistDir = path.resolve(clientRoot, 'dist');

/**
 * Creates and configures the Express application.
 * In development, mounts Vite in middlewareMode for single-port HMR.
 * In production, serves the built React bundle from client/dist.
 */
export async function createApp(httpServer) {
  const app = express();

  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());

  // API routes take priority over frontend SPA fallback
  app.use('/api', apiRoutes);
  app.use('/api', notFoundHandler);

  if (env.nodeEnv === 'development') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      root: clientRoot,
      configFile: path.resolve(clientRoot, 'vite.config.js'),
      server: {
        middlewareMode: true,
        hmr: httpServer ? { server: httpServer } : true,
      },
      appType: 'spa',
    });

    app.use(vite.middlewares);
  } else if (env.nodeEnv === 'production') {
    app.use(express.static(clientDistDir));
    app.get('*', (req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
