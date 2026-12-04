const logger = require('../utils/logger');

const LAYER = 'MIDDLEWARE:HTTP';

function httpLogger(req, res, next) {
  const start = Date.now();
  logger.info(LAYER, `${req.method} ${req.originalUrl}`, { ip: req.ip });

  res.on('finish', () => {
    const duration = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[level](LAYER, `${req.method} ${req.originalUrl} -> ${res.statusCode}`, { duration: `${duration}ms` });
  });

  next();
}

module.exports = httpLogger;
