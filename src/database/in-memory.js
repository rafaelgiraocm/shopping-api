const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { BCRYPT_ROUNDS } = require('../config');
const logger = require('../utils/logger');

const LAYER = 'DATABASE';

const IDS = {
  users: { admin: uuidv4(), user1: uuidv4(), user2: uuidv4() },
  products: { p1: uuidv4(), p2: uuidv4(), p3: uuidv4(), p4: uuidv4(), p5: uuidv4() },
  purchases: { pu1: uuidv4(), pu2: uuidv4(), pu3: uuidv4() },
};

function seedDatabase() {
  logger.info(LAYER, 'Seeding in-memory database...');

  const users = [
    {
      id: IDS.users.admin,
      name: 'Admin',
      email: 'admin@shopping.com',
      password: bcrypt.hashSync('admin123', BCRYPT_ROUNDS),
      role: 'admin',
      createdAt: new Date('2024-01-01').toISOString(),
    },
    {
      id: IDS.users.user1,
      name: 'João Silva',
      email: 'joao@example.com',
      password: bcrypt.hashSync('senha123', BCRYPT_ROUNDS),
      role: 'user',
      createdAt: new Date('2024-01-02').toISOString(),
    },
    {
      id: IDS.users.user2,
      name: 'Maria Souza',
      email: 'maria@example.com',
      password: bcrypt.hashSync('senha456', BCRYPT_ROUNDS),
      role: 'user',
      createdAt: new Date('2024-01-03').toISOString(),
    },
  ];

  const products = [
    {
      id: IDS.products.p1,
      name: 'Notebook Dell Inspiron',
      description: 'Notebook 15" Intel Core i5, 8GB RAM, 256GB SSD',
      price: 3299.99,
      stock: 10,
      createdAt: new Date('2024-01-01').toISOString(),
    },
    {
      id: IDS.products.p2,
      name: 'Mouse Logitech MX Master 3',
      description: 'Mouse sem fio ergonômico com scroll rápido',
      price: 549.90,
      stock: 25,
      createdAt: new Date('2024-01-01').toISOString(),
    },
    {
      id: IDS.products.p3,
      name: 'Teclado Mecânico Keychron K2',
      description: 'Teclado mecânico sem fio compacto',
      price: 799.00,
      stock: 15,
      createdAt: new Date('2024-01-01').toISOString(),
    },
    {
      id: IDS.products.p4,
      name: 'Monitor LG 24" Full HD',
      description: 'Monitor IPS 24 polegadas 75Hz, entrada HDMI e DisplayPort',
      price: 1099.00,
      stock: 8,
      createdAt: new Date('2024-01-01').toISOString(),
    },
    {
      id: IDS.products.p5,
      name: 'Headset Sony WH-1000XM5',
      description: 'Fone de ouvido com cancelamento de ruído ativo',
      price: 1899.00,
      stock: 12,
      createdAt: new Date('2024-01-01').toISOString(),
    },
  ];

  const purchases = [
    {
      id: IDS.purchases.pu1,
      userId: IDS.users.user1,
      items: [
        { productId: IDS.products.p2, productName: 'Mouse Logitech MX Master 3', quantity: 1, unitPrice: 549.90 },
        { productId: IDS.products.p3, productName: 'Teclado Mecânico Keychron K2', quantity: 1, unitPrice: 799.00 },
      ],
      total: 1348.90,
      status: 'completed',
      createdAt: new Date('2024-02-10').toISOString(),
    },
    {
      id: IDS.purchases.pu2,
      userId: IDS.users.user2,
      items: [
        { productId: IDS.products.p1, productName: 'Notebook Dell Inspiron', quantity: 1, unitPrice: 3299.99 },
        { productId: IDS.products.p5, productName: 'Headset Sony WH-1000XM5', quantity: 1, unitPrice: 1899.00 },
      ],
      total: 5198.99,
      status: 'completed',
      createdAt: new Date('2024-02-15').toISOString(),
    },
    {
      id: IDS.purchases.pu3,
      userId: IDS.users.user1,
      items: [
        { productId: IDS.products.p4, productName: 'Monitor LG 24" Full HD', quantity: 2, unitPrice: 1099.00 },
      ],
      total: 2198.00,
      status: 'completed',
      createdAt: new Date('2024-03-01').toISOString(),
    },
  ];

  logger.info(LAYER, `Seeded ${users.length} users, ${products.length} products, ${purchases.length} purchases`);

  return { users, products, purchases };
}

const db = seedDatabase();

module.exports = db;
