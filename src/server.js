const { createApp } = require('./app');
const { PORT } = require('./config');
const logger = require('./utils/logger');

const LAYER = 'SERVER';

const app = createApp();

app.listen(PORT, () => {
  logger.info(LAYER, `Server running on port ${PORT}`);
  logger.info(LAYER, `API base:  http://localhost:${PORT}/api`);
  logger.info(LAYER, `Health:    http://localhost:${PORT}/health`);
  logger.info(LAYER, `Swagger:   http://localhost:${PORT}/api-docs`);
});
