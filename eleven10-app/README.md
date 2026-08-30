# eleven10 — App completo (CRUD + Banco de Dados)

Rede social para atletas, no estilo LinkedIn, com o visual da landing page (fundo escuro + verde neon).

## Estrutura

```
eleven10-app/
  server/   -> API Node + Express + TypeScript + SQLite (better-sqlite3)
  client/   -> Front-end React + TypeScript + Vite
```

## O que tem de CRUD funcionando

- **Usuários**: cadastro, login (JWT), ver perfil, editar perfil, excluir conta
- **Posts (feed)**: criar, listar (geral ou por usuário), editar, excluir
- **Conexões**: solicitar conexão, aceitar, listar, remover/recusar

O banco é SQLite em arquivo (`server/eleven10.db`), criado automaticamente na primeira execução — não precisa instalar nenhum banco separado.

## Como rodar

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
npm run dev
```

A API sobe em `http://localhost:4000`.

### 2. Frontend (em outro terminal)

```bash
cd client
npm install
npm run dev
```

O front sobe em `http://localhost:5173` e já está configurado com proxy pra `/api` → `localhost:4000`.

### 3. Usar

Abra `http://localhost:5173`, crie uma conta, publique um post, procure outros atletas na aba Conexões (crie uma segunda conta em outra aba/anônima pra testar as conexões).

## Próximos passos sugeridos

- Trocar SQLite por Postgres/MySQL quando for para produção (a camada `db.ts` é pequena e fácil de trocar)
- Adicionar upload de foto de perfil
- Adicionar curtidas/comentários nos posts
- Deploy: back-end em Railway/Render, front-end em Vercel/Netlify
