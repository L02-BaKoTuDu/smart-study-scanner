import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

import { env } from './config/env';
import { logger } from './config/logger';
import { swaggerOptions } from './swagger/options';
import apiRoutes from './routes';
import { notFoundHandler } from './middlewares/notFound';
import { errorHandler } from './middlewares/errorHandler';

export function createApp() {
  const app = express();

  // --- Security & parsing -------------------------------------------------
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
    }),
  );
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  // --- Logging ------------------------------------------------------------
  if (env.LOG_LEVEL !== 'silent') {
    app.use(
      morgan(env.isProd ? 'combined' : 'dev', {
        stream: logger.stream,
        skip: (req) => req.originalUrl.startsWith('/api-docs'),
      }),
    );
  }

  // --- Swagger UI ---------------------------------------------------------
  const swaggerSpec = swaggerJsdoc(swaggerOptions);

  // Raw OpenAPI spec — dùng để validate bằng editor.swagger.io
  app.get('/api-docs.json', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.json(swaggerSpec);
  });

  // Trang tài liệu tương tác
  app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
      customSiteTitle: 'Smart Study Scanner API Docs',
      swaggerOptions: {
        persistAuthorization: true,
        docExpansion: 'list',
        displayRequestDuration: true,
        defaultModelsExpandDepth: 2,
        tryItOutEnabled: true,
        filter: true,
      },
    }),
  );

  // --- API ----------------------------------------------------------------
  app.get('/', (_req, res) => {
    res.json({
      success: true,
      data: {
        name: 'Smart Study Scanner API',
        version: '1.0.0',
        documentation: '/api-docs',
        openapi: '/api-docs.json',
        health: '/api/health',
      },
    });
  });

  app.use('/api', apiRoutes);

  // --- Error handling -----------------------------------------------------
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export default createApp;
