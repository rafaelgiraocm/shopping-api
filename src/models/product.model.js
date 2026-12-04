class ProductModel {
  constructor({ id, name, description, price, stock, createdAt }) {
    this.id = id;
    this.name = name;
    this.description = description || '';
    this.price = price;
    this.stock = stock;
    this.createdAt = createdAt || new Date().toISOString();
  }
}

module.exports = ProductModel;
