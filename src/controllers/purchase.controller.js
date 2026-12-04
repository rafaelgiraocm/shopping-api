const express = require('express');
const purchaseService = require('../services/purchase.service');
const authMiddleware = require('../middlewares/auth.middleware');
const logger = require('../utils/logger');

const LAYER = 'CONTROLLER:PURCHASE';
const router = express.Router();

router.get('/purchases', authMiddleware.authenticate, (req, res) => {
  logger.info(LAYER, 'GET /purchases', { userId: req.user.sub, role: req.user.role });
  try {
    const purchases = req.user.role === 'admin'
      ? purchaseService.listAllPurchases()
      : purchaseService.getUserPurchases(req.user.sub);
    return res.json(purchases);
  } catch (err) {
    logger.error(LAYER, 'listPurchases error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/purchases/:id', authMiddleware.authenticate, (req, res) => {
  logger.info(LAYER, 'GET /purchases/:id', { id: req.params.id });
  try {
    const purchase = purchaseService.getPurchaseById(req.params.id, req.user.sub, req.user.role);
    return res.json(purchase);
  } catch (err) {
    logger.error(LAYER, 'getPurchaseById error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/purchases', authMiddleware.authenticate, (req, res) => {
  logger.info(LAYER, 'POST /purchases', { userId: req.user.sub });
  try {
    const { items } = req.body;
    const purchase = purchaseService.createPurchase(req.user.sub, items);
    return res.status(201).json(purchase);
  } catch (err) {
    logger.error(LAYER, 'createPurchase error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
