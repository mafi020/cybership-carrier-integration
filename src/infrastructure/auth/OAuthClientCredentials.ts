import { OAuthClient } from "./OAuthClient";
import { OAuthToken } from "./OAuthToken";
import { HttpClient } from "../http/HttpClient";
import { CarrierError } from "../../domain/errors";

interface ClientCredentialsConfig {
  tokenUrl: string;
  clientId: string;
  clientSecret: string;
  scope?: string;
}

export class ClientCredentialsOAuthClient implements OAuthClient {
  private cachedToken?: OAuthToken;

  constructor(
    private readonly http: HttpClient,
    private readonly config: ClientCredentialsConfig,
  ) {}

  async getToken(): Promise<OAuthToken> {
    // Check for valid token from cache
    if (this.cachedToken && !this.isExpired(this.cachedToken)) {
      return this.cachedToken;
    }

    const token = await this.fetchToken();
    this.cachedToken = token;
    return token;
  }

  private isExpired(token: OAuthToken): boolean {
    // Refresh token 30 seconds early. This allows to avoid edge cases
    return Date.now() >= token.expiresAt - 30_000;
  }

  private async fetchToken(): Promise<OAuthToken> {
    const body = new URLSearchParams({
      grant_type: "client_credentials",
      ...(this.config.scope ? { scope: this.config.scope } : {}),
    });

    const authHeader = Buffer.from(
      `${this.config.clientId}:${this.config.clientSecret}`,
    ).toString("base64");

    const response = await this.http.request<any>({
      method: "POST",
      url: this.config.tokenUrl,
      headers: {
        Authorization: `Basic ${authHeader}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });

    if (response.status !== 200) {
      throw new CarrierError(
        "AUTH",
        "AUTH_ERROR",
        false,
        "Failed to obtain OAuth token",
        response.data,
      );
    }

    const { access_token, expires_in } = response.data ?? {};

    if (!access_token || !expires_in) {
      throw new CarrierError(
        "AUTH",
        "MALFORMED_RESPONSE",
        false,
        "Invalid OAuth token response",
        response.data,
      );
    }

    return {
      accessToken: access_token,
      expiresAt: Date.now() + expires_in * 1000,
    };
  }
}
