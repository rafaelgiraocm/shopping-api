# Shopping API

API REST para controle de compras com autenticação JWT, construída com Node.js e Express.

---

## Descrição

A Shopping API permite que usuários se cadastrem, façam login e realizem compras de produtos. Cada compra é uma lista de produtos com suas respectivas quantidades. A API conta com controle de acesso por papéis (usuário comum e administrador).

---

## Pré-requisitos

- Node.js v18 ou superior
- npm v8 ou superior

---

## Instalação

```bash
# 1. Entre na pasta do projeto
cd shopping-api

# 2. Instale as dependências
npm install

# 3. Inicie o servidor
npm start

# Ou em modo de desenvolvimento (com hot reload)
npm run dev
```

O servidor iniciará na porta **3000** por padrão. Defina a variável de ambiente `PORT` para mudar.

---

## URLs Importantes

| Recurso      | URL                                |
|--------------|------------------------------------|
| API base     | http://localhost:3000/api          |
| Swagger UI   | http://localhost:3000/api-docs     |
| Health check | http://localhost:3000/health       |

---

## Endpoints

### Sistema

| Método | Rota      | Descrição                       | Auth |
|--------|-----------|---------------------------------|------|
| GET    | /health   | Status de saúde da API          | Não  |

### Autenticação

| Método | Rota                 | Descrição              | Auth |
|--------|----------------------|------------------------|------|
| POST   | /api/auth/register   | Cadastrar usuário      | Não  |
| POST   | /api/auth/login      | Login e obtenção do JWT | Não |

### Produtos

| Método | Rota                | Descrição                          | Auth  | Admin |
|--------|---------------------|------------------------------------|-------|-------|
| GET    | /api/products       | Listar todos os produtos           | Sim   | Não   |
| GET    | /api/products/:id   | Buscar produto por ID              | Sim   | Não   |
| POST   | /api/products       | Criar novo produto                 | Sim   | Sim   |
| PUT    | /api/products/:id   | Atualizar produto                  | Sim   | Sim   |
| DELETE | /api/products/:id   | Remover produto                    | Sim   | Sim   |

### Compras

| Método | Rota                 | Descrição                           | Auth |
|--------|----------------------|-------------------------------------|------|
| GET    | /api/purchases       | Listar compras (admin: todas)       | Sim  |
| POST   | /api/purchases       | Realizar nova compra                | Sim  |
| GET    | /api/purchases/:id   | Buscar compra por ID                | Sim  |

---

## Autenticação

A API usa JWT (JSON Web Token). Após o login, inclua o token no header de cada requisição autenticada:

```
Authorization: Bearer <seu_token_jwt>
```

O token expira em **24 horas**.

---

## Dados de Teste

### Usuários

| Nome        | Email                 | Senha    | Papel |
|-------------|-----------------------|----------|-------|
| Admin       | admin@shopping.com    | admin123 | admin |
| João Silva  | joao@example.com      | senha123 | user  |
| Maria Souza | maria@example.com     | senha456 | user  |

### Produtos

| Nome                        | Preço      | Estoque |
|-----------------------------|------------|---------|
| Notebook Dell Inspiron      | R$ 3299,99 | 10      |
| Mouse Logitech MX Master 3  | R$ 549,90  | 25      |
| Teclado Mecânico Keychron K2| R$ 799,00  | 15      |
| Monitor LG 24" Full HD      | R$ 1099,00 | 8       |
| Headset Sony WH-1000XM5     | R$ 1899,00 | 12      |

### Compras de Exemplo

| Usuário     | Itens                                   | Total      |
|-------------|-----------------------------------------|------------|
| João Silva  | Mouse (x1) + Teclado (x1)              | R$ 1348,90 |
| Maria Souza | Notebook (x1) + Headset (x1)           | R$ 5198,99 |
| João Silva  | Monitor (x2)                            | R$ 2198,00 |

---

## Exemplo de Uso

### 1. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "joao@example.com", "password": "senha123"}'
```

### 2. Listar produtos (com token)

```bash
curl http://localhost:3000/api/products \
  -H "Authorization: Bearer <token>"
```

### 3. Realizar uma compra

```bash
curl -X POST http://localhost:3000/api/purchases \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "items": [
      { "productId": "<id-do-produto>", "quantity": 2 }
    ]
  }'
```

---

## Arquitetura

A API é organizada em camadas com responsabilidades bem definidas:

| Camada       | Localização               | Responsabilidade                                      |
|--------------|---------------------------|-------------------------------------------------------|
| Server       | `src/server.js`           | Inicialização do servidor HTTP                        |
| App          | `src/app.js`              | Configuração do Express, middlewares globais e rotas  |
| Controllers  | `src/controllers/`        | Recebimento de requisições HTTP e registro de rotas   |
| Middlewares  | `src/middlewares/`        | Autenticação JWT e logging HTTP                       |
| Services     | `src/services/`           | Regras de negócio                                     |
| Repositories | `src/repositories/`       | Acesso e manipulação dos dados                        |
| Models       | `src/models/`             | Estrutura e tipagem das entidades                     |
| Database     | `src/database/`           | Banco de dados em memória com dados iniciais          |

---

## Logs

Cada camada emite logs com timestamp, nível e identificação da camada:

```
[2024-01-01T12:00:00.000Z] [INFO ] [SERVICE:AUTH] login attempt | {"email":"joao@example.com"}
[2024-01-01T12:00:00.010Z] [INFO ] [SERVICE:AUTH] login successful | {"userId":"..."}
[2024-01-01T12:00:00.015Z] [INFO ] [MIDDLEWARE:HTTP] POST /api/auth/login -> 200 | {"duration":"15ms"}
```

Níveis disponíveis: `DEBUG`, `INFO`, `WARN`, `ERROR`.

---

## Notas Finais

- **Banco de dados em memória**: os dados são reiniciados a cada restart do servidor. Para persistência, substitua o módulo `src/database/in-memory.js` por uma integração com banco de dados real.
- **Segurança**: o `JWT_SECRET` padrão é apenas para desenvolvimento. Em produção, defina a variável de ambiente `JWT_SECRET` com um valor forte e único.
- **Estoque**: ao realizar uma compra, o estoque dos produtos é decrementado automaticamente. Se reiniciar o servidor, o estoque volta ao valor inicial.
- **Papéis**: usuários cadastrados pelo endpoint `/register` sempre recebem o papel `user`. O usuário admin só existe nos dados de seed.
