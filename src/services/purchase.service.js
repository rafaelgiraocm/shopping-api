const purchaseRepository = require('../repositories/purchase.repository');
const productRepository = require('../repositories/product.repository');
const logger = require('../utils/logger');

const LAYER = 'SERVICE:PURCHASE';

const purchaseService = {
  getUserPurchases(userId) {
    logger.info(LAYER, 'getUserPurchases', { userId });
    return purchaseRepository.findByUserId(userId);
  },

  listAllPurchases() {
    logger.info(LAYER, 'listAllPurchases (admin)');
    return purchaseRepository.findAll();
  },

  getPurchaseById(id, userId, role) {
    logger.info(LAYER, 'getPurchaseById', { id, userId });
    const purchase = purchaseRepository.findById(id);
    if (!purchase) {
      throw Object.assign(new Error('Compra não encontrada'), { status: 404 });
    }
    if (role !== 'admin' && purchase.userId !== userId) {
      logger.warn(LAYER, 'access denied for purchase', { purchaseId: id, userId });
      throw Object.assign(new Error('Acesso negado'), { status: 403 });
    }
    return purchase;
  },

  createPurchase(userId, items) {
    logger.info(LAYER, 'createPurchase', { userId, itemCount: items ? items.length : 0 });

    if (!items || items.length === 0) {
      throw Object.assign(new Error('A compra deve ter pelo menos um item'), { status: 400 });
    }

    const resolvedItems = [];
    let total = 0;

    // Phase 1: validate all items before touching stock
    for (const item of items) {
      if (!item.productId || !item.quantity || item.quantity <= 0) {
        throw Object.assign(new Error('Cada item deve ter productId e quantity > 0'), { status: 400 });
      }

      const product = productRepository.findById(item.productId);
      if (!product) {
        throw Object.assign(new Error(`Produto não encontrado: ${item.productId}`), { status: 404 });
      }

      if (product.stock < item.quantity) {
        throw Object.assign(
          new Error(`Estoque insuficiente para "${product.name}": disponível ${product.stock}`),
          { status: 422 }
        );
      }

      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
      });

      total += product.price * item.quantity;
    }

    // Phase 2: deduct stock
    for (const item of resolvedItems) {
      productRepository.updateStock(item.productId, -item.quantity);
      logger.debug(LAYER, 'stock deducted', { productId: item.productId, qty: item.quantity });
    }

    total = Math.round(total * 100) / 100;
    const purchase = purchaseRepository.create({ userId, items: resolvedItems, total, status: 'completed' });

    logger.info(LAYER, 'purchase created', { purchaseId: purchase.id, total });
    return purchase;
  },
};

module.exports = purchaseService;
