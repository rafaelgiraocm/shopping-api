const { expect } = require('chai');
const { request } = require('../helpers/request');
const { getResponseSchema } = require('../helpers/schema');
const { getToken, bearer } = require('../helpers/auth');
const { findProductIdByName } = require('../helpers/products');
const { loadFixture } = require('../helpers/data');

const data = loadFixture('purchases');

describe('Compras', () => {
  let userToken;
  let user2Token;
  let productId;

  before(async () => {
    userToken = await getToken('user');
    user2Token = await getToken('user2');
    productId = await findProductIdByName(userToken, data.productName);
  });

  describe('GET /api/purchases', () => {
    const schema = (status) => getResponseSchema('get', '/api/purchases', status);

    it('T25 - 200: lista as compras do usuário autenticado', async () => {
      const res = await request().get('/api/purchases').set(bearer(userToken));

      expect(res.status).to.equal(200);
      expect(res.body).to.matchSchema(schema(200));
      expect(res.body).to.be.an('array').that.is.not.empty;
      const userIds = new Set(res.body.map((p) => p.userId));
      expect(userIds.size, 'usuário comum só deve ver as próprias compras').to.equal(1);
    });

    it('T26 - 401: rejeita requisição sem token', async () => {
      const res = await request().get('/api/purchases');

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });
  });

  describe('POST /api/purchases', () => {
    const schema = (status) => getResponseSchema('post', '/api/purchases', status);
    const itemsOf = (id, quantity) => ({ items: [{ productId: id, quantity }] });

    it('T27 - 201: realiza uma compra', async () => {
      const res = await request().post('/api/purchases').set(bearer(userToken)).send(itemsOf(productId, data.validQuantity));

      expect(res.status).to.equal(201);
      expect(res.body).to.matchSchema(schema(201));
      expect(res.body.items).to.have.lengthOf(1);
      expect(res.body.items[0]).to.include({ productId, quantity: data.validQuantity });
      expect(res.body.total).to.be.closeTo(res.body.items[0].unitPrice * data.validQuantity, 0.001);
    });

    it('T28 - 400: rejeita compra sem itens', async () => {
      const res = await request().post('/api/purchases').set(bearer(userToken)).send(data.emptyPurchase);

      expect(res.status).to.equal(400);
      expect(res.body).to.matchSchema(schema(400));
      expect(res.body.error).to.equal(data.messages.emptyItems);
    });

    it('T29 - 401: rejeita requisição sem token', async () => {
      const res = await request().post('/api/purchases').send(itemsOf(productId, data.validQuantity));

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T30 - 404: rejeita produto inexistente', async () => {
      const res = await request()
        .post('/api/purchases')
        .set(bearer(userToken))
        .send(itemsOf(data.nonExistentId, data.validQuantity));

      expect(res.status).to.equal(404);
      expect(res.body).to.matchSchema(schema(404));
      expect(res.body.error).to.include(data.messages.productNotFound);
    });

    it('T31 - 422: rejeita quantidade acima do estoque', async () => {
      const res = await request()
        .post('/api/purchases')
        .set(bearer(userToken))
        .send(itemsOf(productId, data.excessiveQuantity));

      expect(res.status).to.equal(422);
      expect(res.body).to.matchSchema(schema(422));
      expect(res.body.error).to.include(data.messages.insufficientStock);
    });
  });

  describe('GET /api/purchases/{id}', () => {
    const schema = (status) => getResponseSchema('get', '/api/purchases/{id}', status);
    let purchaseId;

    before(async () => {
      const res = await request().get('/api/purchases').set(bearer(userToken));
      purchaseId = res.body[0].id;
    });

    it('T32 - 200: retorna a compra do próprio usuário', async () => {
      const res = await request().get(`/api/purchases/${purchaseId}`).set(bearer(userToken));

      expect(res.status).to.equal(200);
      expect(res.body).to.matchSchema(schema(200));
      expect(res.body.id).to.equal(purchaseId);
    });

    it('T33 - 401: rejeita requisição sem token', async () => {
      const res = await request().get(`/api/purchases/${purchaseId}`);

      expect(res.status).to.equal(401);
      expect(res.body).to.matchSchema(schema(401));
      expect(res.body.error).to.equal(data.messages.noToken);
    });

    it('T34 - 403: nega acesso à compra de outro usuário', async () => {
      const res = await request().get(`/api/purchases/${purchaseId}`).set(bearer(user2Token));

      expect(res.status).to.equal(403);
      expect(res.body).to.matchSchema(schema(403));
      expect(res.body.error).to.equal(data.messages.accessDenied);
    });

    it('T35 - 404: compra inexistente', async () => {
      const res = await request().get(`/api/purchases/${data.nonExistentId}`).set(bearer(userToken));

      expect(res.status).to.equal(404);
      expect(res.body).to.matchSchema(schema(404));
      expect(res.body.error).to.equal(data.messages.purchaseNotFound);
    });
  });
});
