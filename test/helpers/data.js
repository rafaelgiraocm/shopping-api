const path = require('path');

/** Carrega um arquivo de massa de dados de test/fixtures. */
const loadFixture = (name) => require(path.join(__dirname, '..', 'fixtures', `${name}.json`));

/** Gera um e-mail único a partir de um prefixo e domínio. */
const uniqueEmail = ({ prefix, domain }) => `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1e4)}@${domain}`;

module.exports = { loadFixture, uniqueEmail };
