const { request } = require('./request');
const { bearer } = require('./auth');

/** Cria um produto (requer token de admin) e retorna o corpo da resposta. */
async function createProduct(adminToken, product) {
  const res = await request().post('/api/products').set(bearer(adminToken)).send(product);
  if (res.status !== 201) throw new Error(`Falha ao criar produto: HTTP ${res.status} ${JSON.stringify(res.body)}`);
  return res.body;
}

/** Remove um produto ignorando 404 (útil em hooks de limpeza). */
async function deleteProduct(adminToken, id) {
  await request().delete(`/api/products/${id}`).set(bearer(adminToken));
}

/** Busca o ID de um produto pelo nome. */
async function findProductIdByName(token, name) {
  const res = await request().get('/api/products').set(bearer(token));
  const product = (res.body || []).find((p) => p.name === name);
  if (!product) throw new Error(`Produto "${name}" não encontrado na API`);
  return product.id;
}

module.exports = { createProduct, deleteProduct, findProductIdByName };
