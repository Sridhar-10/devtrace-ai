# @devtrace/node-sdk

Node.js monitoring SDK for DevTrace AI.

## Requirements

- Node.js 20+
- DevTrace AI backend

## Installation

```bash
npm install @devtrace/node-sdk
```

## Initialize

```typescript
import { DevTrace } from "@devtrace/node-sdk";

DevTrace.init({
  apiKey: process.env.DEVTRACE_API_KEY!,
  endpoint: "http://localhost:8000",
  service: "payment-service",
  environment: "development",
});
```

## Capture exceptions

```typescript
try {
  await processPayment();
} catch (error) {
  await DevTrace.captureException(error);
}
```

## Capture custom messages

```typescript
await DevTrace.captureMessage("Payment service started", {
  severity: "info",
});
```

## Capture request context

```typescript
await DevTrace.captureException(error, {
  context: {
    requestMethod: "POST",
    requestPath: "/api/v1/payments",
    statusCode: 500,
  },
});
```

## Environment variables

```env
DEVTRACE_API_KEY=your_project_api_key
```

Never expose project API keys in frontend applications or commit them to Git.
