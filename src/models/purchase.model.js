class PurchaseModel {
  constructor({ id, userId, items, total, status = 'pending', createdAt }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.total = total;
    this.status = status;
    this.createdAt = createdAt || new Date().toISOString();
  }
}

module.exports = PurchaseModel;
