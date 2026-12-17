import { DevTrace } from "./dist/index.js";

DevTrace.init({
  apiKey: process.env.DEVTRACE_API_KEY,
  endpoint: "http://localhost:8000",
  service: "sdk-test-service",
  environment: "development",
});

try {
  await DevTrace.captureException(
    new Error("Test error captured by DevTrace SDK"),
    {
      context: {
        requestMethod: "POST",
        requestPath: "/api/v1/payments",
        statusCode: 500,
      },
    },
  );

  console.log("DevTrace event sent successfully");
} catch (error) {
  console.error("DevTrace event delivery failed:", error.message);
}
