const express = require('express');
const swaggerUi = require('swagger-ui-express');
const { loadSwagger } = require('./config/swagger');
const httpLogger = require('./middlewares/logger.middleware');
const healthController = require('./controllers/health.controller');
const authController = require('./controllers/auth.controller');
const productController = require('./controllers/product.controller');
const purchaseController = require('./controllers/purchase.controller');
const logger = require('./utils/logger');

const LAYER = 'APP';

function createApp() {
  logger.info(LAYER, 'creating Express application');

  const app = express();

  app.use(express.json());
  app.use(httpLogger);

  const swaggerSpec = loadSwagger();
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
  logger.info(LAYER, 'Swagger UI registered at /api-docs');

  app.use('/', healthController);
  app.use('/api', authController);
  app.use('/api', productController);
  app.use('/api', purchaseController);

  app.use((req, res) => {
    logger.warn(LAYER, `404 Not Found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({ error: 'Rota não encontrada' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    logger.error(LAYER, 'unhandled error', { message: err.message, stack: err.stack });
    res.status(500).json({ error: 'Erro interno do servidor' });
  });

  return app;
}

module.exports = { createApp };
