const { expect } = require('chai');
const { request } = require('../helpers/request');
const { getResponseSchema } = require('../helpers/schema');
const { loadFixture } = require('../helpers/data');

const data = loadFixture('health');

describe('Health - GET /health', () => {
  it('T01 - 200: retorna o status da API conforme o schema HealthResponse', async () => {
    const res = await request().get('/health');

    expect(res.status).to.equal(200);
    expect(res.headers['content-type']).to.match(/application\/json/);
    expect(res.body).to.matchSchema(getResponseSchema('get', '/health', 200));
    expect(res.body.status).to.equal(data.expectedStatus);
    expect(res.body.uptime).to.be.a('number').and.at.least(0);
  });
});
