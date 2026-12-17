export type DevTraceSeverity =
  | "debug"
  | "info"
  | "warning"
  | "error"
  | "critical";

export interface DevTraceConfig {
  apiKey: string;
  endpoint: string;
  service: string;
  environment?: string;
  enabled?: boolean;
  timeoutMs?: number;
}

export interface EventContext {
  requestMethod?: string;
  requestPath?: string;
  statusCode?: number;
}

export interface EventPayload {
  event_id: string;
  service: string;
  environment: string;
  severity: DevTraceSeverity;
  message: string;
  exception_type?: string;
  stack_trace?: string;
  request_method?: string;
  request_path?: string;
  status_code?: number;
  occurred_at: string;
}

export interface CaptureOptions {
  severity?: DevTraceSeverity;
  context?: EventContext;
}

export interface CaptureMessageOptions extends CaptureOptions {}
