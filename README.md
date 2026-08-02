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

Install dependencies and build the isolated multi-language runner once from the repository root:

```bash
npm install
npm run runners:build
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

The API test suite includes Docker integration tests for every supported language. They run when `codeforge-runner:latest` has been built, and skip otherwise; CI should always build the image first.

## API

`GET /health` returns service status.

`GET /languages` returns the editor languages and their execution capabilities. `POST /run` accepts `{ "language", "code", "stdin" }`. See the [product specification](docs/PRODUCT_SPEC.md) for the response schema and development-runner limits.

## Architecture direction

The browser reads language capability information from the API before enabling Run. Each supported language runs in a resource-constrained, network-disabled Docker container. The production path will enqueue the job and return an execution id; dedicated worker services will execute language images and publish status/result updates.
