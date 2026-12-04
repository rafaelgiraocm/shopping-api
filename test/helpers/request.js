const supertest = require('supertest');

if (!process.env.BASE_URL) {
  throw new Error('BASE_URL não definida. Configure o arquivo .env na raiz do projeto.');
}

/** Cliente HTTP apontando para a API definida em BASE_URL (.env). */
const request = () => supertest(process.env.BASE_URL);

module.exports = { request };
