module.exports = {
  JWT_SECRET: process.env.JWT_SECRET || 'shopping-api-secret-key-change-in-production',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  PORT: parseInt(process.env.PORT, 10) || 3000,
  BCRYPT_ROUNDS: 10,
};
