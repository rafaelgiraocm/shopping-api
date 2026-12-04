const { v4: uuidv4 } = require('uuid');
const db = require('../database/in-memory');
const PurchaseModel = require('../models/purchase.model');
const logger = require('../utils/logger');

const LAYER = 'REPOSITORY:PURCHASE';

const purchaseRepository = {
  findAll() {
    logger.debug(LAYER, 'findAll');
    return db.purchases.map(p => new PurchaseModel(p));
  },

  findById(id) {
    logger.debug(LAYER, 'findById', { id });
    const purchase = db.purchases.find(p => p.id === id);
    return purchase ? new PurchaseModel(purchase) : null;
  },

  findByUserId(userId) {
    logger.debug(LAYER, 'findByUserId', { userId });
    return db.purchases.filter(p => p.userId === userId).map(p => new PurchaseModel(p));
  },

  create(data) {
    logger.debug(LAYER, 'create', { userId: data.userId });
    const purchase = new PurchaseModel({ ...data, id: uuidv4(), createdAt: new Date().toISOString() });
    db.purchases.push({ ...purchase });
    return purchase;
  },
};

module.exports = purchaseRepository;
