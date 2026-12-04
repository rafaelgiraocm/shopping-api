const authService = require('../services/auth.service');
const logger = require('../utils/logger');

const LAYER = 'MIDDLEWARE:AUTH';

const authMiddleware = {
  authenticate(req, res, next) {
    logger.debug(LAYER, 'authenticate', { path: req.path });

    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      logger.warn(LAYER, 'missing or invalid Authorization header');
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    const token = authHeader.split(' ')[1];
    try {
      const payload = authService.verifyToken(token);
      req.user = payload;
      logger.debug(LAYER, 'token valid', { userId: payload.sub });
      next();
    } catch (err) {
      logger.warn(LAYER, 'invalid token', { error: err.message });
      return res.status(401).json({ error: 'Token inválido ou expirado' });
    }
  },

  requireAdmin(req, res, next) {
    logger.debug(LAYER, 'requireAdmin', { userId: req.user && req.user.sub });
    if (!req.user || req.user.role !== 'admin') {
      logger.warn(LAYER, 'access denied - not admin', { userId: req.user && req.user.sub });
      return res.status(403).json({ error: 'Acesso restrito a administradores' });
    }
    next();
  },
};

module.exports = authMiddleware;
