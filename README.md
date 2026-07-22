# Incident Hub

A modern full-stack incident response dashboard built with React 19, NestJS 11,
and TypeScript. Incident Hub is a public portfolio project demonstrating
monorepo architecture, shared contracts, REST API design, runtime validation,
<!-- OpenAPI documentation, responsive UI, automated tests, and containerization. -->

## Highlights

- Live incident timeline and operational metrics
- Incident declaration and status workflow
- Severity and status filtering
- Shared TypeScript contracts between frontend and backend
- Globally validated NestJS DTOs with strict payload whitelisting
- Interactive Swagger documentation
- Unit and end-to-end API tests
- Responsive, accessible React operations interface
- npm workspaces, Docker Compose, and GitHub Actions CI

## Stack

- React 19 and Vite 8
- NestJS 11 and Express
- TypeScript
- class-validator and class-transformer
- Swagger / OpenAPI
- Jest and Supertest
- CSS with responsive layouts

## Structure

```text
incident-hub/
├── apps/
│   ├── api/             # NestJS REST API
│   └── web/             # React operations dashboard
├── packages/
│   └── shared/          # Shared domain contracts
├── compose.yml
└── package.json
```

## Run locally

Requirements: Node.js 22 or newer.

```bash
npm install
npm run build -w @incident-hub/shared
npm run dev
```

- Web dashboard: <http://localhost:5173>
- API: <http://localhost:3000/api>
- Swagger UI: <http://localhost:3000/docs>
- Health endpoint: <http://localhost:3000/api/health>

Vite proxies `/api` requests to NestJS during local development.

## Quality checks

```bash
npm run lint
npm test
npm run test:e2e
npm run build
```

## API endpoints

- `GET /api/health`
- `GET /api/incidents`
- `GET /api/incidents/dashboard`
- `GET /api/incidents/{id}`
- `POST /api/incidents`
- `PATCH /api/incidents/{id}`
- `DELETE /api/incidents/{id}`

The sample uses an in-memory repository seeded with realistic incidents. This
keeps the project immediately runnable while preserving a service boundary that
can be replaced with PostgreSQL, Prisma, or another persistence adapter.

## Docker

```bash
docker compose up --build
```

Open <http://localhost:8080>. Nginx serves the React build and proxies `/api`
requests to the NestJS container.

## Environment

- `PORT`: API port, default `3000`.
- `WEB_ORIGIN`: allowed browser origin, default `http://localhost:5173`.
- `VITE_API_URL`: frontend API base path, default `/api`.

## License

MIT
