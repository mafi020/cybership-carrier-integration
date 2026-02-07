// tests/upsCarrier.test.ts
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import nock from "nock";
import { UpsCarrier } from "../src/carriers/ups/UpsCarrier";
import { FetchHttpClient } from "../src/infrastructure/http/FetchHttpClient";
import { ClientCredentialsOAuthClient } from "../src/infrastructure/auth/OAuthClientCredentials";
import { RateRequest } from "../src/domain/model";

describe("UPS Carrier Integration (stubbed)", () => {
  let rateService: UpsCarrier;
  let oauthClient: ClientCredentialsOAuthClient;
  let httpClient: FetchHttpClient;

  const sampleRequest: RateRequest = {
    origin: {
      street1: "123 Main St",
      city: "New York",
      state: "NY",
      postalCode: "10001",
      country: "US",
    },
    destination: {
      street1: "456 Market St",
      city: "San Francisco",
      state: "CA",
      postalCode: "94105",
      country: "US",
    },
    packages: [{ weightKg: 2, lengthCm: 10, widthCm: 5, heightCm: 4 }],
    serviceLevel: "STANDARD",
  };

  beforeEach(() => {
    httpClient = new FetchHttpClient();
    oauthClient = new ClientCredentialsOAuthClient(httpClient, {
      clientId: "fake-client-id",
      clientSecret: "fake-client-secret",
      tokenUrl: "https://example.com/oauth/token",
    });
    rateService = new UpsCarrier(httpClient, oauthClient);
  });

  afterEach(() => {
    nock.cleanAll();
  });

  it("fetches rates successfully", async () => {
    nock("https://example.com")
      .post("/oauth/token")
      .reply(200, { access_token: "token123", expires_in: 3600 });

    nock("https://onlinetools.ups.com")
      .post("/ship/v1/rating/Rate")
      .reply(200, {
        RatedShipment: [
          {
            Service: { Code: "03", Description: "UPS Ground" },
            TotalCharges: { MonetaryValue: "15.00", CurrencyCode: "USD" },
          },
        ],
      });

    const rates = await rateService.getRates(sampleRequest);

    expect(rates).toBeInstanceOf(Array);
    expect(rates[0]).toMatchObject({
      carrier: "UPS",
      totalCharge: { amount: 15, currency: "USD" },
    });
  });

  it("handles malformed UPS response gracefully", async () => {
    nock("https://example.com")
      .post("/oauth/token")
      .reply(200, { access_token: "token123", expires_in: 3600 });

    nock("https://onlinetools.ups.com")
      .post("/ship/v1/rating/Rate")
      .reply(200, { unexpected: "data" });

    const rates = await rateService.getRates(sampleRequest);

    expect(rates).toEqual([]); // should return empty array
  });

  it("handles OAuth failure correctly", async () => {
    nock("https://example.com")
      .post("/oauth/token")
      .reply(401, { error: "invalid_client" });

    await expect(rateService.getRates(sampleRequest)).rejects.toThrow(
      /Failed to obtain OAuth token/,
    );
  });

  it("handles UPS timeout correctly", async () => {
    nock("https://example.com")
      .post("/oauth/token")
      .reply(200, { access_token: "token123", expires_in: 3600 });

    // Simulate a real timeout exceeding the 10s timeout in the carrier
    nock("https://onlinetools.ups.com")
      .post("/ship/v1/rating/Rate")
      .delay(15_000) // more than 10s
      .reply(200, { RatedShipment: [] });

    await expect(rateService.getRates(sampleRequest)).rejects.toThrow(
      /UPS API call failed/,
    );
  }, 20000); // allow extra time for this test
});
