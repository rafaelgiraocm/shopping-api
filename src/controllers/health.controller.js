const express = require('express');
const logger = require('../utils/logger');

const LAYER = 'CONTROLLER:HEALTH';
const router = express.Router();

router.get('/health', (req, res) => {
  logger.info(LAYER, 'health check requested');
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
  });
});

module.exports = router;
