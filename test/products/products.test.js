const { expect } = require('chai');
const { request } = require('../helpers/request');
const { getResponseSchema } = require('../helpers/schema');
const { getToken, bearer } = require('../helpers/auth');
const { createProduct, deleteProduct, findProductIdByName } = require('../helpers/products');
const { loadFixture } = require('../helpers/data');

const data = loadFixture('products');
const schemaFor = (method, path, status) => getResponseSchema(method, path, status);

describe('Produtos', () => {
  let adminToken;
  let userToken;
  let seedProductId;

  before(async () => {
    adminToken = await getToken('admin');
    userToken = await getToken('user');
    seedProductId = await findProductIdByName(userToken, data.seedProductName);
  });

  describe('GET /api/products', () => {
    const schema = (status) => schemaFor('get', '/api/products', status);

    it('T08 - 200: lista os produtos', async () => {
      const res = await request().get('/api/products').set(bearer(userToken));

      expect(res.status).to.equal(200);
      expect(res.body).to.matchSchema(schema(200));
      expect(res.body).to.be.an('array').that.is.not.empty;
    });

    it('T09 - 401: rejeita requisição sem token', async () => {
      const res = await request().get('/api/products');

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });
  });

  describe('POST /api/products', () => {
    const schema = (status) => schemaFor('post', '/api/products', status);
    let createdId;

    after(async () => {
      if (createdId) await deleteProduct(adminToken, createdId);
    });

    it('T10 - 201: admin cria produto', async () => {
      const res = await request().post('/api/products').set(bearer(adminToken)).send(data.newProduct);

      expect(res.status).to.equal(201);
      expect(res.body).to.matchSchema(schema(201));
      expect(res.body).to.include(data.newProduct);
      createdId = res.body.id;
    });

    it('T11 - 400: rejeita produto sem campos obrigatórios', async () => {
      const res = await request().post('/api/products').set(bearer(adminToken)).send(data.invalidProduct);

      expect(res.status).to.equal(400);
      expect(res.body).to.matchSchema(schema(400));
      expect(res.body.error).to.equal(data.messages.missingFields);
    });

    it('T12 - 401: rejeita requisição sem token', async () => {
      const res = await request().post('/api/products').send(data.genericProduct);

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T13 - 403: rejeita usuário sem perfil admin', async () => {
      const res = await request().post('/api/products').set(bearer(userToken)).send(data.genericProduct);

      expect(res.status).to.equal(403);
      expect(res.body).to.matchSchema(schema(403));
      expect(res.body.error).to.equal(data.messages.adminOnly);
    });
  });

  describe('GET /api/products/{id}', () => {
    const schema = (status) => schemaFor('get', '/api/products/{id}', status);

    it('T14 - 200: retorna o produto pelo ID', async () => {
      const res = await request().get(`/api/products/${seedProductId}`).set(bearer(userToken));

      expect(res.status).to.equal(200);
      expect(res.body).to.matchSchema(schema(200));
      expect(res.body).to.include({ id: seedProductId, name: data.seedProductName });
    });

    it('T15 - 401: rejeita requisição sem token', async () => {
      const res = await request().get(`/api/products/${seedProductId}`);

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T16 - 404: produto inexistente', async () => {
      const res = await request().get(`/api/products/${data.nonExistentId}`).set(bearer(userToken));

      expect(res.status).to.equal(404);
      expect(res.body).to.matchSchema(schema(404));
      expect(res.body.error).to.equal(data.messages.notFound);
    });
  });

  describe('PUT /api/products/{id}', () => {
    const schema = (status) => schemaFor('put', '/api/products/{id}', status);
    let productId;

    before(async () => {
      productId = (await createProduct(adminToken, data.newProduct)).id;
    });

    after(async () => {
      await deleteProduct(adminToken, productId);
    });

    it('T17 - 200: admin atualiza produto', async () => {
      const res = await request().put(`/api/products/${productId}`).set(bearer(adminToken)).send(data.updatedProduct);

      expect(res.status).to.equal(200);
      expect(res.body).to.matchSchema(schema(200));
      expect(res.body).to.include({ id: productId, ...data.updatedProduct });
    });

    it('T18 - 401: rejeita requisição sem token', async () => {
      const res = await request().put(`/api/products/${productId}`).send(data.genericProduct);

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T19 - 403: rejeita usuário sem perfil admin', async () => {
      const res = await request().put(`/api/products/${productId}`).set(bearer(userToken)).send(data.genericProduct);

      expect(res.status).to.equal(403);
      expect(res.body).to.matchSchema(schema(403));
      expect(res.body.error).to.equal(data.messages.adminOnly);
    });

    it('T20 - 404: produto inexistente', async () => {
      const res = await request()
        .put(`/api/products/${data.nonExistentId}`)
        .set(bearer(adminToken))
        .send(data.genericProduct);

      expect(res.status).to.equal(404);
      expect(res.body).to.matchSchema(schema(404));
      expect(res.body.error).to.equal(data.messages.notFound);
    });
  });

  describe('DELETE /api/products/{id}', () => {
    const schema = (status) => schemaFor('delete', '/api/products/{id}', status);
    let productId;

    before(async () => {
      productId = (await createProduct(adminToken, data.newProduct)).id;
    });

    it('T21 - 401: rejeita requisição sem token', async () => {
      const res = await request().delete(`/api/products/${productId}`);

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T22 - 403: rejeita usuário sem perfil admin', async () => {
      const res = await request().delete(`/api/products/${productId}`).set(bearer(userToken));

      expect(res.status).to.equal(403);
      expect(res.body).to.matchSchema(schema(403));
      expect(res.body.error).to.equal(data.messages.adminOnly);
    });

    it('T23 - 404: produto inexistente', async () => {
      const res = await request().delete(`/api/products/${data.nonExistentId}`).set(bearer(adminToken));

      expect(res.status).to.equal(404);
      expect(res.body).to.matchSchema(schema(404));
      expect(res.body.error).to.equal(data.messages.notFound);
    });

    it('T24 - 204: admin remove produto', async () => {
      const res = await request().delete(`/api/products/${productId}`).set(bearer(adminToken));

      expect(res.status).to.equal(204);
      expect(schema(204), 'Swagger não declara corpo para 204').to.be.null;
      expect(res.text).to.be.empty;

      const check = await request().get(`/api/products/${productId}`).set(bearer(adminToken));
      expect(check.status).to.equal(404);
    });
  });
});
