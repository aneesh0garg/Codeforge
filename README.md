# CodeForge

CodeForge is a coding-workspace MVP: a Monaco editor, standard input, live output, and a local JavaScript execution API.

> **Security:** the included runner is for trusted local development only. It executes code in a child process on the API host and is not a sandbox. Do not expose it publicly. Read the production acceptance criteria in [the product specification](docs/PRODUCT_SPEC.md).

## Apps

| App | Purpose | Local port |
| --- | --- | --- |
| `apps/web` | Next.js coding workspace | 3000 |
| `apps/api` | NestJS API and bounded local runner | 3001 |
| `apps/judge` | Reserved for the future queued isolated worker | — |

## Requirements

- Node.js 20.9 or newer
- npm 10 or newer

## Run locally

Install dependencies once from the repository root:

```bash
npm install
```

Copy `.env.example` to the appropriate local environment files if changing defaults. Start both apps:

```bash
npm run dev
```

To start one app at a time, use `npm run dev:api` or `npm run dev:web`.

Open `http://localhost:3000`. The API health check is at `http://localhost:3001/health`.

## Checks

```bash
npm run lint
npm run test
npm run build
```

`apps/api` owns API unit and end-to-end tests. The e2e suite needs an environment that permits a local listening socket.

## API

`GET /health` returns service status.

`POST /run` accepts `{ "language", "code", "stdin" }`. See the [product specification](docs/PRODUCT_SPEC.md) for the response schema and development-runner limits.

## Architecture direction

The browser submits an execution request to the API. Today the API invokes a bounded local process for trusted development. The production path will instead enqueue the job and return an execution id; dedicated worker services will execute in isolated language images and publish status/result updates.
