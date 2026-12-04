const { v4: uuidv4 } = require('uuid');
const db = require('../database/in-memory');
const ProductModel = require('../models/product.model');
const logger = require('../utils/logger');

const LAYER = 'REPOSITORY:PRODUCT';

const productRepository = {
  findAll() {
    logger.debug(LAYER, 'findAll');
    return db.products.map(p => new ProductModel(p));
  },

  findById(id) {
    logger.debug(LAYER, 'findById', { id });
    const product = db.products.find(p => p.id === id);
    return product ? new ProductModel(product) : null;
  },

  create(data) {
    logger.debug(LAYER, 'create', { name: data.name });
    const product = new ProductModel({ ...data, id: uuidv4(), createdAt: new Date().toISOString() });
    db.products.push({ ...product });
    return product;
  },

  update(id, data) {
    logger.debug(LAYER, 'update', { id });
    const idx = db.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    db.products[idx] = { ...db.products[idx], ...data };
    return new ProductModel(db.products[idx]);
  },

  updateStock(id, delta) {
    logger.debug(LAYER, 'updateStock', { id, delta });
    const idx = db.products.findIndex(p => p.id === id);
    if (idx === -1) return null;
    db.products[idx].stock += delta;
    return new ProductModel(db.products[idx]);
  },

  delete(id) {
    logger.debug(LAYER, 'delete', { id });
    const idx = db.products.findIndex(p => p.id === id);
    if (idx === -1) return false;
    db.products.splice(idx, 1);
    return true;
  },
};

module.exports = productRepository;
