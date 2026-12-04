const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_ROUNDS } = require('../config');
const userRepository = require('../repositories/user.repository');
const logger = require('../utils/logger');

const LAYER = 'SERVICE:AUTH';

const authService = {
  async register({ name, email, password }) {
    logger.info(LAYER, 'register attempt', { email });

    if (userRepository.emailExists(email)) {
      logger.warn(LAYER, 'register failed - email already exists', { email });
      throw Object.assign(new Error('Email já cadastrado'), { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const user = userRepository.create({ name, email, password: hashedPassword, role: 'user' });

    logger.info(LAYER, 'user registered', { userId: user.id });
    return user.toPublic();
  },

  async login({ email, password }) {
    logger.info(LAYER, 'login attempt', { email });

    const user = userRepository.findByEmail(email);
    if (!user) {
      logger.warn(LAYER, 'login failed - user not found', { email });
      throw Object.assign(new Error('Credenciais inválidas'), { status: 401 });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      logger.warn(LAYER, 'login failed - wrong password', { email });
      throw Object.assign(new Error('Credenciais inválidas'), { status: 401 });
    }

    const token = jwt.sign(
      { sub: user.id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    logger.info(LAYER, 'login successful', { userId: user.id });
    return { token, user: user.toPublic() };
  },

  verifyToken(token) {
    logger.debug(LAYER, 'verifyToken');
    return jwt.verify(token, JWT_SECRET);
  },
};

module.exports = authService;
