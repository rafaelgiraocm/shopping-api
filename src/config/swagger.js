const path = require('path');
const fs = require('fs');
const yaml = require('js-yaml');
const logger = require('../utils/logger');

const LAYER = 'CONFIG:SWAGGER';

function loadSwagger() {
  const swaggerPath = path.join(__dirname, '..', '..', 'swagger.yaml');
  logger.info(LAYER, 'loading swagger spec', { path: swaggerPath });
  const content = fs.readFileSync(swaggerPath, 'utf8');
  return yaml.load(content);
}

module.exports = { loadSwagger };
