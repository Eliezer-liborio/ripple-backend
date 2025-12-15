# Ripple Backend API

Backend Node.js + Express + PostgreSQL para a plataforma Ripple de experiências ao vivo.

## 🚀 Início Rápido

### Pré-requisitos

- Node.js 18+
- PostgreSQL 14+
- npm ou pnpm

### Instalação Local

1. **Clone o repositório**
```bash
git clone https://github.com/seu-usuario/ripple-backend.git
cd ripple-backend
```

2. **Instale as dependências**
```bash
npm install
# ou
pnpm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.example .env
```

Edite `.env` com suas configurações:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/ripple_db
JWT_SECRET=sua-chave-secreta-aqui
JWT_REFRESH_SECRET=sua-chave-refresh-aqui
CORS_ORIGIN=http://localhost:3000,http://localhost:5173
```

4. **Configure o banco de dados**
```bash
npm run db:push
```

5. **Inicie o servidor**
```bash
npm run dev
```

O servidor estará disponível em `http://localhost:3001`

## 📚 Estrutura do Projeto

```
src/
├── config/           # Configurações (banco, JWT, env)
├── controllers/      # Lógica dos endpoints
├── middleware/       # Auth, CORS, error handling
├── routes/          # Definição das rotas
├── schemas/         # Validação com Zod
├── utils/           # Funções auxiliares (JWT, password)
└── index.ts         # Entry point
```

## 🔌 Endpoints da API

### Autenticação

```
POST /api/users/signup
POST /api/users/login
POST /api/users/refresh
POST /api/users/logout
```

### Usuários

```
GET /api/users/me              # Dados do usuário autenticado
GET /api/users/:userId         # Dados de um usuário
PATCH /api/users/me            # Atualizar dados
```

### Experiências

```
GET /api/experiences           # Listar todas
GET /api/experiences/:id       # Detalhes
GET /api/experiences/creator/:creatorId
POST /api/experiences          # Criar (autenticado)
PATCH /api/experiences/:id     # Atualizar (autenticado)
DELETE /api/experiences/:id    # Deletar (autenticado)
```

### Vídeos

```
GET /api/videos/:id
GET /api/videos/creator/:creatorId
POST /api/videos               # Criar (autenticado)
PATCH /api/videos/:id          # Atualizar (autenticado)
PATCH /api/videos/:id/views    # Incrementar visualizações
DELETE /api/videos/:id         # Deletar (autenticado)
```

### Follows

```
GET /api/follows/:userId/followers
GET /api/follows/:userId/following
GET /api/follows/:followerId/is-following/:followingId
POST /api/follows              # Seguir (autenticado)
DELETE /api/follows/:followerId/:followingId  # Deixar de seguir
```

## 🧪 Testando a API

### Com Postman

1. Importe a coleção (arquivo `postman_collection.json`)
2. Configure a variável `base_url` para `http://localhost:3001`
3. Teste os endpoints

### Com cURL

```bash
# Signup
curl -X POST http://localhost:3001/api/users/signup \
  -H "Content-Type: application/json" \
  -d '{
    "name": "João Silva",
    "email": "joao@example.com",
    "password": "Senha123",
    "userId": "joaosilva"
  }'

# Login
curl -X POST http://localhost:3001/api/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "emailOrPhone": "joao@example.com",
    "password": "Senha123"
  }'

# Criar experiência (com token)
curl -X POST http://localhost:3001/api/experiences \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <seu-token-aqui>" \
  -d '{
    "title": "Aula de Música",
    "category": "music",
    "duration": 60,
    "creatorId": "user-id",
    "creatorName": "João Silva",
    "isLive": true
  }'
```

## 🗄️ Banco de Dados

### Migrations

```bash
# Criar nova migration
npm run db:migrate

# Visualizar banco de dados
npm run db:studio

# Push schema sem migration
npm run db:push
```

### Schema

O banco possui as seguintes tabelas:
- **users** - Usuários da plataforma
- **experiences** - Experiências ao vivo
- **videos** - Vídeos
- **follows** - Relacionamentos de seguidores
- **refresh_tokens** - Tokens de refresh para segurança

## 🔐 Segurança

- Senhas são hasheadas com bcrypt (10 rounds)
- JWT com access tokens de curta duração (15 minutos)
- Refresh tokens de longa duração (7 dias)
- CORS configurável
- Validação de entrada com Zod
- Proteção contra SQL injection via Prisma

## 📦 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `DATABASE_URL` | String de conexão PostgreSQL | - |
| `PORT` | Porta do servidor | 3001 |
| `NODE_ENV` | Ambiente (development/production) | development |
| `JWT_SECRET` | Chave secreta JWT | - |
| `JWT_REFRESH_SECRET` | Chave secreta refresh token | - |
| `JWT_EXPIRES_IN` | Expiração access token | 15m |
| `JWT_REFRESH_EXPIRES_IN` | Expiração refresh token | 7d |
| `CORS_ORIGIN` | Origins permitidas (separadas por vírgula) | http://localhost:3000 |
| `LOG_LEVEL` | Nível de logging | debug |

## 🚢 Deploy

### Railway

1. **Crie uma conta em [railway.app](https://railway.app)**

2. **Conecte seu repositório GitHub**

3. **Railway detectará automaticamente Node.js**

4. **Configure variáveis de ambiente:**
   - Vá para Settings → Variables
   - Adicione todas as variáveis do `.env.example`

5. **Railway criará automaticamente um PostgreSQL**
   - Copie a `DATABASE_URL` gerada

6. **Deploy automático**
   - Cada push para `main` faz deploy automático

### Variáveis de Ambiente em Produção

```env
DATABASE_URL=postgresql://user:password@host:5432/ripple_db
NODE_ENV=production
JWT_SECRET=gere-uma-chave-aleatoria-segura
JWT_REFRESH_SECRET=gere-outra-chave-aleatoria-segura
CORS_ORIGIN=https://seu-dominio.com,https://www.seu-dominio.com
PORT=3001
```

## 📝 Scripts

```bash
npm run dev          # Iniciar em modo desenvolvimento
npm run build        # Build para produção
npm start            # Iniciar servidor em produção
npm run db:push      # Push schema ao banco
npm run db:migrate   # Criar migration
npm run db:studio    # Abrir Prisma Studio
npm run lint         # Verificar linting
npm run test         # Rodar testes
```

## 🐛 Troubleshooting

### Erro: "DATABASE_URL não está configurada"
- Verifique se `.env` existe e tem `DATABASE_URL`
- Certifique-se de que PostgreSQL está rodando

### Erro: "ECONNREFUSED" no banco
- Verifique se PostgreSQL está rodando
- Verifique se a `DATABASE_URL` está correta

### Erro: "Token inválido"
- Certifique-se de que `JWT_SECRET` está configurado
- Verifique se o token não expirou

### CORS bloqueando requisições
- Verifique `CORS_ORIGIN` em `.env`
- Adicione o domínio do frontend

## 📚 Documentação Adicional

- [Express.js Docs](https://expressjs.com/)
- [Prisma Docs](https://www.prisma.io/docs/)
- [JWT.io](https://jwt.io/)
- [Zod Docs](https://zod.dev/)

## 📄 Licença

MIT

## 👥 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

---

**Status:** ✅ Pronto para deploy
**Última atualização:** 2025-12-15
