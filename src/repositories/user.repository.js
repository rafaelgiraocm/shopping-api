const { v4: uuidv4 } = require('uuid');
const db = require('../database/in-memory');
const UserModel = require('../models/user.model');
const logger = require('../utils/logger');

const LAYER = 'REPOSITORY:USER';

const userRepository = {
  findAll() {
    logger.debug(LAYER, 'findAll');
    return db.users.map(u => new UserModel(u));
  },

  findById(id) {
    logger.debug(LAYER, 'findById', { id });
    const user = db.users.find(u => u.id === id);
    return user ? new UserModel(user) : null;
  },

  findByEmail(email) {
    logger.debug(LAYER, 'findByEmail', { email });
    const user = db.users.find(u => u.email === email);
    return user ? new UserModel(user) : null;
  },

  create(data) {
    logger.debug(LAYER, 'create', { email: data.email });
    const user = new UserModel({ ...data, id: uuidv4(), createdAt: new Date().toISOString() });
    db.users.push({ ...user });
    return user;
  },

  emailExists(email) {
    logger.debug(LAYER, 'emailExists', { email });
    return db.users.some(u => u.email === email);
  },
};

module.exports = userRepository;
