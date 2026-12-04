const { request } = require('./request');

/** Perfis de usuário cujas credenciais estão no .env. */
const CREDENTIALS = {
  admin: { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD },
  user: { email: process.env.USER_EMAIL, password: process.env.USER_PASSWORD },
  user2: { email: process.env.USER2_EMAIL, password: process.env.USER2_PASSWORD },
};

function getCredentials(profile) {
  const credentials = CREDENTIALS[profile];
  if (!credentials || !credentials.email || !credentials.password) {
    throw new Error(`Credenciais do perfil "${profile}" ausentes no .env`);
  }
  return credentials;
}

/** Faz login e retorna a resposta completa. */
async function login(email, password) {
  return request()
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send({ email, password });
}

/** Faz login com um perfil do .env (admin | user | user2) e retorna o token JWT. */
async function getToken(profile) {
  const { email, password } = getCredentials(profile);
  const res = await login(email, password);
  if (res.status !== 200 || !res.body.token) {
    throw new Error(`Falha no login do perfil "${profile}": HTTP ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body.token;
}

/** Cabeçalho Authorization pronto para uso com .set(). */
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { login, getToken, getCredentials, bearer };
