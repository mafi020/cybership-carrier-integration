export type CarrierErrorType =
  | "AUTH_ERROR"
  | "RATE_LIMITED"
  | "INVALID_REQUEST"
  | "UPSTREAM_ERROR"
  | "TIMEOUT"
  | "MALFORMED_RESPONSE";

export class CarrierError extends Error {
  constructor(
    public readonly carrier: string,
    public readonly type: CarrierErrorType,
    public readonly retryable: boolean,
    message: string,
    public readonly details?: unknown,
  ) {
    super(message);
  }
}
