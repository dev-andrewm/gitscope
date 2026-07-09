# GitScope MVP

MVP em React de um dashboard para descoberta e triagem de projetos promissores do GitHub.

## Local do projeto

O caminho principal do projeto agora e:

```bash
/Users/andre/Desktop/Projetos/GitScope
```

Existe tambem um link de compatibilidade no caminho antigo:

```bash
/Users/andre/Desktop/GitScope
```

## O que tem aqui

- dashboard em React com filtros, ranking e painel de detalhes
- score explicavel com sinais, riscos e insight acionavel
- watchlist persistida em `localStorage`
- base simulada com fallback e camada pronta para banco + coleta real
- scripts de migracao e sincronizacao da API do GitHub

## Como rodar

Entre na pasta do projeto:

```bash
cd /Users/andre/Desktop/Projetos/GitScope
```

Instale as dependencias:

```bash
npm install
```

Se quiser usar banco e coleta real, copie as variaveis de ambiente:

```bash
cp .env.example .env.local
```

Edite `DATABASE_URL` e `GITHUB_TOKEN`.

Se quiser subir um PostgreSQL local rapidamente:

```bash
docker compose up -d
```

Depois aplique o schema:

```bash
npm run db:migrate
```

Se quiser testar o modo banco sem depender do GitHub ainda:

```bash
npm run db:seed:sample
```

Para sincronizar projetos reais do GitHub:

```bash
npm run sync:github -- --query="topic:shopify archived:false stars:>50" --pages=1 --per-page=10
```

Suba a API local em um terminal:

```bash
npm run dev:api
```

Suba o frontend em outro terminal:

```bash
npm run dev
```

Depois abra `http://localhost:5173`.

## Modos de uso

- sem `DATABASE_URL`: a API usa a base local em `shared/sampleProjects.js`
- com `DATABASE_URL`: a API passa a ler do PostgreSQL
- com `DATABASE_URL` + `db:seed:sample`: voce testa o fluxo completo de banco sem chamar a API do GitHub
- com `DATABASE_URL` + `GITHUB_TOKEN`: voce pode popular o banco com repositorios reais usando `sync:github`

## Proximo passo

Adicionar jobs agendados para coleta incremental, snapshots diarios e classificacao automatica mais refinada.
