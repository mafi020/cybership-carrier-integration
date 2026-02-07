import { OAuthToken } from "./OAuthToken";

export interface OAuthClient {
  getToken(): Promise<OAuthToken>;
}
