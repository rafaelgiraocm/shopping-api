# Manual de Uso — `/testar-json-schema-de-apis`

## Nome

**testar-json-schema-de-apis**

Skill de nível de usuário, localizado em `~/.claude/skills/testar-json-schema-de-apis/` e, portanto, disponível em qualquer projeto aberto no Claude Code.

## Objetivo

Verificar se as respostas de uma API REST estão em conformidade com o **JSON Schema** documentado no Swagger/OpenAPI do projeto.

O skill:
- considera cada **operação** (verbo HTTP + endpoint);
- cria **um caso de teste para cada status code** documentado na operação (3 status codes = 3 verificações);
- usa os dados já existentes no banco (listados num arquivo do projeto) para montar as requisições;
- executa **somente** testes de conformidade de JSON Schema, sem outras técnicas de teste;
- gera um relatório final com requisição, schema esperado, resposta recebida e erros encontrados.

## Modo de uso

Pré-requisitos:
1. A API precisa estar no ar e acessível na URL informada.
2. O projeto precisa ter o arquivo Swagger (JSON ou YAML).
3. Os dados de teste (ex.: usuários, produtos, credenciais) precisam estar descritos num arquivo do projeto (ex.: `README.md`).

Sintaxe:

```
/testar-json-schema-de-apis --argumento="valor" --argumento2="valor"
```

Exemplo completo:

```
/testar-json-schema-de-apis --funcionalidade="Compras" --swagger="src/docs/swagger.json" --url="http://localhost:3000" --dados-banco="Produtos e Usuários" --arquivo-dados="README.md" --tipo-relatorio="HTML" --caminho-relatorio="relatorios/relatorio.html"
```

Exemplo usando só alguns argumentos (os demais assumem o padrão):

```
/testar-json-schema-de-apis --funcionalidade="Pedidos" --url="http://localhost:8080" --tipo-relatorio="Markdown" --caminho-relatorio="relatorios/pedidos.md"
```

Sem argumentos, o skill usa todos os valores padrão:

```
/testar-json-schema-de-apis
```

## Argumentos esperados

Todos são opcionais. Caminhos relativos partem da raiz do projeto atual.

| Argumento             | Descrição                                                        | Exemplo                       | Padrão                      |
|-----------------------|------------------------------------------------------------------|-------------------------------|-----------------------------|
| `--funcionalidade`    | Funcionalidade primária da API a ser testada                     | `Compras`                     | `Compras`                   |
| `--swagger`           | Caminho do arquivo Swagger/OpenAPI                               | `src/docs/swagger.json`       | `src/docs/swagger.json`     |
| `--url`               | URL base do servidor da API                                      | `http://localhost:3000`       | `http://localhost:3000`     |
| `--dados-banco`       | Dados já cadastrados no banco de dados                           | `Produtos e Usuários`         | `Produtos e Usuários`       |
| `--arquivo-dados`     | Arquivo do projeto que lista os dados de teste                   | `README.md`                   | `README.md`                 |
| `--tipo-relatorio`    | Formato do relatório: `HTML`, `Markdown` (`MD`) ou `JSON`        | `HTML`                        | `HTML`                      |
| `--caminho-relatorio` | Caminho (pasta + arquivo) onde o relatório será salvo            | `relatorios/relatorio.html`   | `relatorios/relatorio.html` |

Observações:
- Use aspas duplas nos valores, principalmente quando tiverem espaços.
- Argumentos desconhecidos são ignorados e o skill avisa quais foram.
- Os valores padrão assumidos são informados no início da execução.

## Saída esperada

1. **Plano de testes** exibido antes da execução: tabela com cada operação × status code a ser verificado.
2. **Relatório** salvo em `--caminho-relatorio`, no formato de `--tipo-relatorio`, contendo:
   - Cabeçalho: funcionalidade, data/hora, URL, Swagger e arquivo de dados usados.
   - Resumo: total de operações e de casos; quantidade **Conforme**, **Não conforme** e **Não executado**.
   - Para cada caso de teste:
     1. A requisição enviada (método, URL, headers relevantes com tokens mascarados, corpo);
     2. O JSON Schema esperado (já resolvido, sem `$ref`);
     3. O JSON recebido no corpo da resposta (com o status code recebido);
     4. Os possíveis erros identificados (campo, esperado × recebido) ou "Nenhum".
3. **Resumo no chat**: padrões assumidos, contagem de resultados, principais não conformidades e o caminho do relatório.

Casos cujo status code não pode ser provocado de forma realista (ex.: `500`) aparecem como **Não executado**, com o motivo.
