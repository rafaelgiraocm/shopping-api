const { expect } = require('chai');
const { request } = require('../helpers/request');
const { getResponseSchema } = require('../helpers/schema');
const { getCredentials } = require('../helpers/auth');
const { loadFixture, uniqueEmail } = require('../helpers/data');

const data = loadFixture('auth');
const PATH = '/api/auth/register';
const schemaFor = (status) => getResponseSchema('post', PATH, status);

describe('Auth - POST /api/auth/register', () => {
  it('T02 - 201: cadastra um novo usuário', async () => {
    const { name, emailPrefix, emailDomain, password } = data.registerValid;
    const payload = { name, email: uniqueEmail({ prefix: emailPrefix, domain: emailDomain }), password };

    const res = await request().post(PATH).send(payload);

    expect(res.status).to.equal(201);
    expect(res.body).to.matchSchema(schemaFor(201));
    expect(res.body.message).to.equal(data.messages.registered);
    expect(res.body.user).to.include({ name: payload.name, email: payload.email, role: 'user' });
    expect(res.body.user).to.not.have.property('password');
  });

  it('T03 - 400: rejeita cadastro sem campos obrigatórios', async () => {
    const res = await request().post(PATH).send(data.registerMissingFields);

    expect(res.status).to.equal(400);
    expect(res.body).to.matchSchema(schemaFor(400));
    expect(res.body.error).to.equal(data.messages.registerMissingFields);
  });

  it('T04 - 409: rejeita e-mail já cadastrado', async () => {
    const payload = { ...data.registerDuplicated, email: getCredentials('user').email };

    const res = await request().post(PATH).send(payload);

    expect(res.status).to.equal(409);
    expect(res.body).to.matchSchema(schemaFor(409));
    expect(res.body.error).to.equal(data.messages.emailAlreadyRegistered);
  });
});
