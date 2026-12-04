const express = require('express');
const productService = require('../services/product.service');
const authMiddleware = require('../middlewares/auth.middleware');
const logger = require('../utils/logger');

const LAYER = 'CONTROLLER:PRODUCT';
const router = express.Router();

router.get('/products', authMiddleware.authenticate, (req, res) => {
  logger.info(LAYER, 'GET /products');
  try {
    const products = productService.listProducts();
    return res.json(products);
  } catch (err) {
    logger.error(LAYER, 'listProducts error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.get('/products/:id', authMiddleware.authenticate, (req, res) => {
  logger.info(LAYER, 'GET /products/:id', { id: req.params.id });
  try {
    const product = productService.getProductById(req.params.id);
    return res.json(product);
  } catch (err) {
    logger.error(LAYER, 'getProductById error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/products', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  logger.info(LAYER, 'POST /products');
  try {
    const product = productService.createProduct(req.body);
    return res.status(201).json(product);
  } catch (err) {
    logger.error(LAYER, 'createProduct error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.put('/products/:id', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  logger.info(LAYER, 'PUT /products/:id', { id: req.params.id });
  try {
    const product = productService.updateProduct(req.params.id, req.body);
    return res.json(product);
  } catch (err) {
    logger.error(LAYER, 'updateProduct error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.delete('/products/:id', authMiddleware.authenticate, authMiddleware.requireAdmin, (req, res) => {
  logger.info(LAYER, 'DELETE /products/:id', { id: req.params.id });
  try {
    productService.deleteProduct(req.params.id);
    return res.status(204).send();
  } catch (err) {
    logger.error(LAYER, 'deleteProduct error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
