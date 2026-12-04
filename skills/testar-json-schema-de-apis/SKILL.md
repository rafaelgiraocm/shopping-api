---
name: testar-json-schema-de-apis
description: Testa uma API REST verificando se o corpo das respostas de cada operação (verbo + endpoint) e de cada status code está em conformidade com o JSON Schema definido no Swagger/OpenAPI, e gera um relatório. Use quando o usuário invocar /testar-json-schema-de-apis ou pedir validação de contrato/JSON Schema das respostas de uma API a partir do Swagger.
argument-hint: --funcionalidade="Compra" --swagger="src/docs/swagger.json" --url="http://localhost:3000" --dados-banco="Produtos e Usuários" --arquivo-dados="README.md" --tipo-relatorio="HTML" --caminho-relatorio="relatorios/relatorio.html"
---

# Testar JSON Schema de APIs

## Argumentos recebidos

```
$ARGUMENTS
```

## 1. Interpretação dos argumentos

Os argumentos chegam no formato `--nome="valor"`. Extraia cada um deles. Para qualquer argumento ausente, use o valor padrão da tabela abaixo e informe ao usuário, no início da execução, quais padrões foram assumidos.

| Argumento              | Variável              | Padrão                        |
|------------------------|-----------------------|-------------------------------|
| `--funcionalidade`     | FUNCIONALIDADE        | `Compras`                     |
| `--swagger`            | CAMINHO_SWAGGER       | `src/docs/swagger.json`       |
| `--url`                | URL_SERVIDOR          | `http://localhost:3000`       |
| `--dados-banco`        | DADOS_BANCO           | `Produtos e Usuários`         |
| `--arquivo-dados`      | ARQUIVO_DADOS_TESTE   | `README.md`                   |
| `--tipo-relatorio`     | TIPO_RELATORIO        | `HTML`                        |
| `--caminho-relatorio`  | CAMINHO_RELATORIO     | `relatorios/relatorio.html`   |

Regras de interpretação:
- Caminhos relativos são resolvidos a partir do diretório de trabalho atual (raiz do projeto).
- TIPO_RELATORIO aceita, sem diferenciar maiúsculas/minúsculas: `HTML`, `Markdown` (ou `MD`), `JSON`. Se a extensão de CAMINHO_RELATORIO não combinar com o tipo, mantenha o caminho informado pelo usuário, mas gere o conteúdo no formato de TIPO_RELATORIO.
- Se um argumento desconhecido for passado, ignore-o e avise o usuário.

## 2. Objetivo

Testar a API de **{FUNCIONALIDADE}** com o objetivo de avaliar se as respostas obtidas de requisições às suas operações estão em conformidade com o JSON Schema proposto no Swagger.

## 3. Contexto

- O Swagger está disponível em **{CAMINHO_SWAGGER}**.
- "Operação" é a combinação de **verbo HTTP + endpoint** (ex.: `GET /produtos`).
- A API já está de pé e acessível a partir do endereço **{URL_SERVIDOR}**. Se `servers`/`host`/`basePath` do Swagger indicar um prefixo de caminho, aplique-o sobre URL_SERVIDOR.
- "JSON Schema" é o modelo JSON da resposta que será devolvida após uma requisição à API (resolva `$ref`, `allOf`, `oneOf`, `anyOf` e `components`/`definitions`).
- Há respostas diferentes para cada status code documentado. Se uma operação documenta 3 status codes, serão **três verificações** de JSON Schema para essa operação.
- Já existem **{DADOS_BANCO}** registrados na base; eles estão listados no arquivo **{ARQUIVO_DADOS_TESTE}** do projeto. Use esses dados (IDs, credenciais de teste, etc.) para montar as requisições.

## 4. Regras

1. Execute **apenas** os testes de verificação de JSON Schema descritos no Contexto.
2. **Não** aplique técnicas de teste adicionais (sem testes de carga, segurança, valor-limite, fuzzing etc.). Só monte as requisições necessárias para provocar cada status code documentado.
3. Registre **todos** os testes que serão executados antes de executá-los e gere um relatório ao final.
4. Não altere o código da API nem o Swagger.

## 5. Procedimento

1. **Ler o Swagger** em CAMINHO_SWAGGER e o ARQUIVO_DADOS_TESTE.
2. **Inventariar as operações**: para cada `path` × verbo, liste cada status code documentado em `responses` e o schema esperado (ou "sem corpo" quando não houver `content`/`schema`).
3. **Planejar os testes**: um caso por (operação × status code). Para cada caso, defina a requisição (método, URL, headers, body) que deve provocar aquele status, usando os dados de DADOS_BANCO. Se a operação exigir autenticação, obtenha o token pela operação de login documentada usando as credenciais de teste do ARQUIVO_DADOS_TESTE. Apresente essa lista ao usuário (tabela resumida) antes de executar.
   - Se um status code não puder ser provocado de forma realista (ex.: 500), registre o caso como **"Não executado"** com o motivo, sem inventar resultado.
   - Considere a ordem de execução para não invalidar dados de outros casos (ex.: execute `DELETE` depois dos testes que dependem do recurso; prefira criar recursos próprios para excluir).
4. **Executar** cada requisição contra URL_SERVIDOR (ex.: `curl` ou um script Node/Python no diretório temporário/scratchpad, não no projeto). Capture: status code recebido, headers relevantes e corpo da resposta.
5. **Validar** o corpo recebido contra o schema esperado. Prefira um validador real (ex.: `ajv` via `npx`, ou `jsonschema` em Python) executado em script temporário; se não houver, valide manualmente campo a campo. Verifique pelo menos:
   - status code recebido = status code esperado (se diferente, registre e valide contra o schema do status realmente recebido, se documentado);
   - tipo raiz (objeto/array);
   - propriedades `required` presentes;
   - tipos de cada propriedade (`string`, `number`, `integer`, `boolean`, `array`, `object`, `null`/`nullable`);
   - `format`, `enum`, `items` de arrays e objetos aninhados;
   - propriedades extras não documentadas (aponte como divergência quando `additionalProperties: false`, ou como observação caso contrário);
   - `Content-Type` da resposta compatível com o documentado.
6. **Classificar** cada caso como `Conforme`, `Não conforme` ou `Não executado`.

## 6. Relatório

Gere o relatório no formato TIPO_RELATORIO e salve em CAMINHO_RELATORIO (crie as pastas necessárias). O relatório deve conter:

- **Cabeçalho**: funcionalidade, data/hora, URL do servidor, caminho do Swagger, arquivo de dados de teste.
- **Resumo**: total de operações, total de casos, quantidade Conforme / Não conforme / Não executado.
- **Para cada caso de teste** (agrupado por operação):
  1. **Requisição enviada** — método, URL completa, headers relevantes (mascare tokens, ex.: `Bearer eyJ...***`) e corpo.
  2. **JSON Schema esperado** — schema resolvido (sem `$ref`) do status code em questão.
  3. **JSON recebido no corpo da resposta** — com o status code recebido.
  4. **Possíveis erros identificados** — lista objetiva de divergências (caminho do campo, esperado vs. recebido), ou "Nenhum".

Diretrizes por formato:
- **HTML**: arquivo único, autocontido (CSS inline, sem dependências externas), com blocos `<pre>` para JSON formatado, selo colorido de status por caso e seções recolhíveis (`<details>`) por operação. Escape caracteres HTML no conteúdo JSON.
- **Markdown**: títulos por operação, blocos de código ```json para schema e resposta.
- **JSON**: objeto com `resumo` e array `casos`, cada um com `operacao`, `statusEsperado`, `requisicao`, `schemaEsperado`, `statusRecebido`, `respostaRecebida`, `resultado`, `erros`.

## 7. Saída final ao usuário

Ao terminar, responda com:
- os padrões assumidos (se houver);
- o resumo numérico (Conforme / Não conforme / Não executado);
- a lista curta dos casos não conformes com o principal erro de cada um;
- o caminho do relatório gerado.
