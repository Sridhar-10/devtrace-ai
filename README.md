# DevTrace AI

**AI-Powered Production Incident Investigation Platform**

DevTrace AI is an application monitoring and debugging platform designed to help developers capture application errors, investigate incidents, identify potential root causes, and validate suggested fixes using AI.

The goal is to reduce the time developers spend investigating production issues by connecting application telemetry, source-code analysis, and automated testing.

> 🚧 **Project Status:** Early development – Core event ingestion and the initial Node.js SDK are under development.

## Key Features

### Current implementation

- [x] FastAPI backend initialization
- [x] React + TypeScript frontend initialization
- [x] PostgreSQL database integration
- [x] Project registration API
- [x] Project-specific API key generation
- [x] Secure API key hashing in the database
- [x] Application error event ingestion
- [x] Event payload validation using Pydantic
- [x] Duplicate event prevention
- [x] Project-scoped event retrieval
- [x] Initial TypeScript Node.js monitoring SDK

### Planned features

- [ ] Automatic Express error monitoring
- [ ] Application incident dashboard
- [ ] Incident grouping and deduplication
- [ ] AI-powered root-cause analysis
- [ ] Source-code analysis using GitHub integration
- [ ] AI-generated code fix suggestions
- [ ] Automated regression test generation
- [ ] Isolated Docker-based test execution
- [ ] Incident investigation reports

## Architecture

```text
                    Monitored Application
                            |
                            v
                  DevTrace Node.js SDK
                            |
                            v
                    FastAPI Backend
                            |
                 Event Ingestion API
                            |
                            v
                       PostgreSQL
                            |
                            v
                    Incident Management
                            |
                            v
                   AI Investigation Engine
                            |
                            v
                  Root Cause & Fix Suggestions
                            |
                            v
                    Automated Testing
                            |
                            v
                    React Dashboard
```

## Technology Stack

| Component             | Technology              |
| --------------------- | ----------------------- |
| Frontend              | React, TypeScript, Vite |
| Styling               | CSS / Tailwind CSS      |
| Backend               | Python, FastAPI         |
| Database              | PostgreSQL              |
| ORM                   | SQLAlchemy              |
| Validation            | Pydantic                |
| Monitoring SDK        | Node.js, TypeScript     |
| SDK Build             | tsup                    |
| AI Orchestration      | LangGraph (planned)     |
| LLM                   | Groq (planned)          |
| Background Processing | Redis (planned)         |
| Containerization      | Docker                  |

## Project Structure

```text
devtrace-ai/
│
├── apps/
│   ├── api/
│   │   ├── app/
│   │   │   ├── routes/
│   │   │   │   ├── projects.py
│   │   │   │   └── events.py
│   │   │   ├── database.py
│   │   │   ├── main.py
│   │   │   ├── models.py
│   │   │   ├── schemas.py
│   │   │   └── security.py
│   │   ├── requirements.txt
│   │   └── .env
│   │
│   └── web/
│       ├── src/
│       ├── public/
│       ├── package.json
│       └── vite.config.ts
│
├── packages/
│   └── node-sdk/
│       ├── src/
│       │   ├── index.ts
│       │   ├── client.ts
│       │   └── types.ts
│       ├── package.json
│       ├── tsconfig.json
│       └── tsup.config.ts
│
├── docker/
│   └── docker-compose.yml
│
├── docs/
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Python 3.11+
- Node.js 20+
- npm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/devtrace-ai.git

cd devtrace-ai
```

### 2. Start PostgreSQL

```bash
docker compose -f docker/docker-compose.yml up -d
```

PostgreSQL runs locally on port `5432`.

### 3. Configure the backend

```bash
cd apps/api

python3 -m venv .venv

source .venv/bin/activate

pip install -r requirements.txt
```

Create an `.env` file inside `apps/api`:

```env
DATABASE_URL=postgresql+psycopg://devtrace:devtrace_local_password@localhost:5432/devtrace

DEVTRACE_ADMIN_KEY=your-secure-admin-key
```

### 4. Start the backend

From `apps/api`:

```bash
uvicorn app.main:app --reload --port 8000
```

Backend URL:

```text
http://localhost:8000
```

API documentation:

```text
http://localhost:8000/docs
```

Health check:

```text
http://localhost:8000/health
```

### 5. Start the frontend

Open another terminal:

```bash
cd apps/web

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Configure `apps/web/.env.local`:

```env
VITE_API_URL=http://localhost:8000
```

Restart Vite after changing environment variables.

## API Endpoints

### Health

| Method | Endpoint  | Description                 |
| ------ | --------- | --------------------------- |
| GET    | `/`       | API welcome message         |
| GET    | `/health` | Backend and database health |

### Projects

| Method | Endpoint    | Description                      |
| ------ | ----------- | -------------------------------- |
| POST   | `/projects` | Register a monitored application |

Project registration requires the `X-Admin-Key` header.

### Events

| Method | Endpoint         | Description                                  |
| ------ | ---------------- | -------------------------------------------- |
| POST   | `/events/ingest` | Submit an application error event            |
| GET    | `/events`        | Retrieve events for an authenticated project |

Event endpoints require the `X-Project-Key` header.

## Node.js Monitoring SDK

The initial TypeScript SDK is located in:

```text
packages/node-sdk
```

Build the SDK locally:

```bash
cd packages/node-sdk

npm install

npm run typecheck

npm run build
```

### Initialize the SDK

```typescript
import { DevTrace } from "./dist/index.js";

DevTrace.init({
  apiKey: process.env.DEVTRACE_API_KEY!,
  endpoint: "http://localhost:8000",
  service: "payment-service",
  environment: "development",
});
```

### Capture exceptions

```typescript
try {
  await processPayment();
} catch (error) {
  await DevTrace.captureException(error, {
    context: {
      requestMethod: "POST",
      requestPath: "/api/v1/payments",
      statusCode: 500,
    },
  });
}
```

### Capture custom messages

```typescript
await DevTrace.captureMessage("Payment service started", {
  severity: "info",
});
```

**Note:** The SDK is currently intended for local integration testing. It has not yet been published to npm.

## Event Payload

The ingestion API accepts events in this format:

```json
{
  "event_id": "550e8400-e29b-41d4-a716-446655440000",
  "service": "payment-service",
  "environment": "development",
  "severity": "error",
  "message": "Payment processing failed",
  "exception_type": "DatabaseError",
  "stack_trace": "DatabaseError: duplicate transaction reference",
  "request_method": "POST",
  "request_path": "/api/v1/payments",
  "status_code": 500,
  "occurred_at": "2026-12-17T10:00:00Z"
}
```

Events are associated with their registered project. Duplicate event IDs within the same project are not stored twice.

## Security Considerations

- Project API keys are hashed before database storage.
- Admin and project credentials serve different purposes.
- Project events are scoped to the authenticated project.
- Environment variables must not be committed to Git.
- Never send passwords, access tokens, or sensitive personal data in application logs.
- Production deployments will require rate limiting, credential rotation, and additional input redaction.

## Development Roadmap

- [x] Initialize monorepo
- [x] Initialize FastAPI backend
- [x] Initialize React frontend
- [x] Configure PostgreSQL
- [x] Implement project registration
- [x] Implement event ingestion
- [x] Implement project-scoped event retrieval
- [x] Create initial Node.js SDK
- [ ] Verify SDK-to-backend integration
- [ ] Build Express sample application
- [ ] Implement automatic error monitoring
- [ ] Build incident dashboard
- [ ] Add incident grouping
- [ ] Implement AI root-cause analysis
- [ ] Integrate GitHub source-code analysis
- [ ] Generate regression tests
- [ ] Execute tests in isolated containers
- [ ] Deploy the complete platform

## Contributing

Contributions, suggestions, and feedback are welcome.

For development:

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Submit a pull request.

## License

This project is licensed under the MIT License.
