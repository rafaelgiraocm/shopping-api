const productRepository = require('../repositories/product.repository');
const logger = require('../utils/logger');

const LAYER = 'SERVICE:PRODUCT';

const productService = {
  listProducts() {
    logger.info(LAYER, 'listProducts');
    return productRepository.findAll();
  },

  getProductById(id) {
    logger.info(LAYER, 'getProductById', { id });
    const product = productRepository.findById(id);
    if (!product) {
      throw Object.assign(new Error('Produto não encontrado'), { status: 404 });
    }
    return product;
  },

  createProduct(data) {
    logger.info(LAYER, 'createProduct', { name: data.name });
    if (!data.name || data.price === undefined || data.stock === undefined) {
      throw Object.assign(new Error('Campos obrigatórios: name, price, stock'), { status: 400 });
    }
    if (data.price <= 0) {
      throw Object.assign(new Error('Preço deve ser maior que zero'), { status: 400 });
    }
    if (data.stock < 0) {
      throw Object.assign(new Error('Estoque não pode ser negativo'), { status: 400 });
    }
    return productRepository.create(data);
  },

  updateProduct(id, data) {
    logger.info(LAYER, 'updateProduct', { id });
    const existing = productRepository.findById(id);
    if (!existing) {
      throw Object.assign(new Error('Produto não encontrado'), { status: 404 });
    }
    return productRepository.update(id, data);
  },

  deleteProduct(id) {
    logger.info(LAYER, 'deleteProduct', { id });
    const deleted = productRepository.delete(id);
    if (!deleted) {
      throw Object.assign(new Error('Produto não encontrado'), { status: 404 });
    }
  },
};

module.exports = productService;
