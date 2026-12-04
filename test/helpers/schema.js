const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');
const chai = require('chai');

const swaggerPath = path.resolve(process.cwd(), process.env.SWAGGER_PATH || 'swagger.yaml');
const swagger = yaml.load(fs.readFileSync(swaggerPath, 'utf8'));

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);

/** Resolve $ref locais (#/components/...) de forma recursiva. */
function deref(node) {
  if (Array.isArray(node)) return node.map(deref);
  if (!node || typeof node !== 'object') return node;
  if (node.$ref) {
    const target = node.$ref.replace(/^#\//, '').split('/').reduce((obj, key) => obj[key], swagger);
    return deref(target);
  }
  const out = {};
  for (const [key, value] of Object.entries(node)) {
    // "example" é palavra-chave do OpenAPI, não do JSON Schema
    if (key !== 'example') out[key] = deref(value);
  }
  return out;
}

/**
 * Retorna o JSON Schema da resposta declarado no Swagger para
 * método + caminho (no formato do Swagger, ex.: /api/products/{id}) + status.
 * Retorna null quando a resposta não declara corpo (ex.: 204).
 */
function getResponseSchema(method, swaggerPathKey, status) {
  const operation = swagger.paths?.[swaggerPathKey]?.[method.toLowerCase()];
  if (!operation) throw new Error(`Operação ${method.toUpperCase()} ${swaggerPathKey} não existe no Swagger`);
  const response = operation.responses?.[String(status)];
  if (!response) throw new Error(`Status ${status} não documentado para ${method.toUpperCase()} ${swaggerPathKey}`);
  const schema = response.content?.['application/json']?.schema;
  return schema ? deref(schema) : null;
}

/** Plugin Chai: expect(body).to.matchSchema(schema) */
chai.use((_chai, utils) => {
  _chai.Assertion.addMethod('matchSchema', function matchSchema(schema) {
    const body = utils.flag(this, 'object');
    const validate = ajv.compile(schema);
    const valid = validate(body);
    this.assert(
      valid,
      `esperava que o corpo estivesse em conformidade com o JSON Schema, mas: ${ajv.errorsText(validate.errors, { separator: '; ' })}`,
      'esperava que o corpo NÃO estivesse em conformidade com o JSON Schema',
    );
  });
});

module.exports = { getResponseSchema };
