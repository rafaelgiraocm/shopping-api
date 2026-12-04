const { expect } = require('chai');
const { getResponseSchema } = require('../helpers/schema');
const { login, getCredentials } = require('../helpers/auth');
const { loadFixture } = require('../helpers/data');

const data = loadFixture('auth');
const schemaFor = (status) => getResponseSchema('post', '/api/auth/login', status);

describe('Auth - POST /api/auth/login', () => {
  it('T05 - 200: autentica e retorna token JWT', async () => {
    const { email, password } = getCredentials('user');

    const res = await login(email, password);

    expect(res.status).to.equal(200);
    expect(res.body).to.matchSchema(schemaFor(200));
    expect(res.body.token).to.be.a('string').and.match(/^[\w-]+\.[\w-]+\.[\w-]+$/);
    expect(res.body.user.email).to.equal(email);
    expect(res.body.user).to.not.have.property('password');
  });

  it('T06 - 400: rejeita login sem senha', async () => {
    const { email } = getCredentials('user');

    const res = await login(email, undefined);

    expect(res.status).to.equal(400);
    expect(res.body).to.matchSchema(schemaFor(400));
    expect(res.body.error).to.equal(data.messages.loginMissingFields);
  });

  it('T07 - 401: rejeita credenciais inválidas', async () => {
    const { email } = getCredentials('user');

    const res = await login(email, data.loginWrongPassword);

    expect(res.status).to.equal(401);
    expect(res.body).to.matchSchema(schemaFor(401));
    expect(res.body.error).to.equal(data.messages.invalidCredentials);
  });
});
