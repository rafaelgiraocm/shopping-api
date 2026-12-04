const express = require('express');
const authService = require('../services/auth.service');
const logger = require('../utils/logger');

const LAYER = 'CONTROLLER:AUTH';
const router = express.Router();

router.post('/auth/register', async (req, res) => {
  logger.info(LAYER, 'POST /auth/register');
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Campos obrigatórios: name, email, password' });
    }
    const user = await authService.register({ name, email, password });
    return res.status(201).json({ message: 'Usuário cadastrado com sucesso', user });
  } catch (err) {
    logger.error(LAYER, 'register error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

router.post('/auth/login', async (req, res) => {
  logger.info(LAYER, 'POST /auth/login');
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Campos obrigatórios: email, password' });
    }
    const result = await authService.login({ email, password });
    return res.json(result);
  } catch (err) {
    logger.error(LAYER, 'login error', { message: err.message });
    return res.status(err.status || 500).json({ error: err.message });
  }
});

module.exports = router;
