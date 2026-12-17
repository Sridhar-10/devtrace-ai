import { DevTraceClient } from "./client";

import type { CaptureOptions, DevTraceConfig } from "./types";

export type {
  CaptureOptions,
  CaptureMessageOptions,
  DevTraceConfig,
  DevTraceSeverity,
  EventContext,
  EventPayload,
} from "./types";

let client: DevTraceClient | null = null;

export class DevTrace {
  static init(config: DevTraceConfig): void {
    client = new DevTraceClient(config);
  }

  static async captureException(
    error: unknown,
    options: CaptureOptions = {},
  ): Promise<void> {
    if (!client) {
      throw new Error(
        "DevTrace is not initialized. Call DevTrace.init() first.",
      );
    }

    await client.captureException(error, options);
  }

  static async captureMessage(
    message: string,
    options: CaptureOptions = {},
  ): Promise<void> {
    if (!client) {
      throw new Error(
        "DevTrace is not initialized. Call DevTrace.init() first.",
      );
    }

    await client.captureMessage(message, options);
  }
}
