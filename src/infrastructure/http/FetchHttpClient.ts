import { HttpClient, HttpRequest, HttpResponse } from "./HttpClient";
import { CarrierError } from "../../domain/errors";

export class FetchHttpClient implements HttpClient {
  async request<T>(req: HttpRequest): Promise<HttpResponse<T>> {
    const controller = new AbortController();
    const timeout = req.timeoutMs ?? 10_000;

    const id = setTimeout(() => controller.abort(), timeout);

    try {
      const response = await fetch(req.url, {
        method: req.method,
        headers: {
          "Content-Type": "application/json",
          ...req.headers,
        },
        body: req.body ? JSON.stringify(req.body) : undefined,
        signal: controller.signal,
      });

      const text = await response.text();
      let data: any;

      try {
        data = text ? JSON.parse(text) : null;
      } catch {
        throw new CarrierError(
          "HTTP",
          "MALFORMED_RESPONSE",
          false,
          "Failed to parse JSON response",
          { raw: text },
        );
      }

      return {
        status: response.status,
        data,
        headers: Object.fromEntries(response.headers),
      };
    } catch (err: any) {
      if (err.name === "AbortError") {
        throw new CarrierError("HTTP", "TIMEOUT", true, "Request timed out");
      }

      throw err;
    } finally {
      clearTimeout(id);
    }
  }
}
