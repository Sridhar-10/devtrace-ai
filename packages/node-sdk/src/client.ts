import { randomUUID } from "node:crypto";

import type {
  CaptureOptions,
  DevTraceConfig,
  DevTraceSeverity,
  EventPayload,
} from "./types";

export class DevTraceClient {
  private config: Required<DevTraceConfig>;

  constructor(config: DevTraceConfig) {
    if (!config.apiKey.trim()) {
      throw new Error("DevTrace API key is required");
    }

    if (!config.service.trim()) {
      throw new Error("DevTrace service name is required");
    }

    if (!config.endpoint.trim()) {
      throw new Error("DevTrace endpoint is required");
    }

    this.config = {
      apiKey: config.apiKey,
      endpoint: config.endpoint.replace(/\/+$/, ""),
      service: config.service,
      environment: config.environment ?? "development",
      enabled: config.enabled ?? true,
      timeoutMs: config.timeoutMs ?? 5000,
    };
  }

  private async send(payload: EventPayload): Promise<void> {
    if (!this.config.enabled) {
      return;
    }

    const controller = new AbortController();

    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs);

    try {
      const response = await fetch(`${this.config.endpoint}/events/ingest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Project-Key": this.config.apiKey,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(
          `DevTrace ingestion failed with HTTP ${response.status}`,
        );
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  private createPayload(
    message: string,
    severity: DevTraceSeverity,
    options: CaptureOptions,
    error?: Error,
  ): EventPayload {
    return {
      event_id: randomUUID(),
      service: this.config.service,
      environment: this.config.environment,
      severity,
      message,
      exception_type: error?.name,
      stack_trace: error?.stack,
      request_method: options.context?.requestMethod,
      request_path: options.context?.requestPath,
      status_code: options.context?.statusCode,
      occurred_at: new Date().toISOString(),
    };
  }

  async captureException(
    error: unknown,
    options: CaptureOptions = {},
  ): Promise<void> {
    const normalizedError =
      error instanceof Error ? error : new Error(String(error));

    const payload = this.createPayload(
      normalizedError.message,
      options.severity ?? "error",
      options,
      normalizedError,
    );

    await this.send(payload);
  }

  async captureMessage(
    message: string,
    options: CaptureOptions = {},
  ): Promise<void> {
    const payload = this.createPayload(
      message,
      options.severity ?? "info",
      options,
    );

    await this.send(payload);
  }
}
