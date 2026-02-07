Cybership Carrier Integration Service (UPS)

## Features:

- Accepts a carrier specific rate request and returns rate quotes.
- Adding a new carrier does not need changes to base code.
- OAuth 2.0 authentication with caching and refresh token.
- Strong typing using TypeScript & data validation with Zod.
- Smooth error handling.
- Stubbed integration tests using vitest and nock.

## Getting Started

### Clone & Install

```
    git clone https://github.com/mafi020/cybership-carrier-integration.git
    cd cybership-carrier-integration
    npm install
```

### Environment variables:Create a .env file (or use .env.example) with \*\*:

```
    UPS_CLIENT_ID=your_client_id
    UPS_CLIENT_SECRET=your_client_secret
    UPS_TOKEN_URL=https://onlinetools.ups.com/oauth/token
```

No real credentials are needed for tests — everything is stubbed.

### Run tests

```
   npm test
```

## Tests include:

- Successful rate fetch

- Malformed UPS response

- OAuth failure

- UPS timeout

## Architecture Notes

- All business logic is carrier-agnostic. Domain models and validation are separate from carrier payloads.
- Carrier interface ensures new carriers can be added without touching existing adapters.
- HttpClient abstracts fetch/axios details.
- ClientCredentialsOAuthClient manges token, caching, and refresh.
- Error handling: CarrierError is structured, retryable, and carrier-specific.
- Integration tests stub HTTP responses to simulate real API behavior without needing real keys.

## What I would improve with more time

- Support optional UPS fields like service levels, shipment options
- Add tracking operations.
- Implement retry with backoff strategies
- Add logging and metrics for observability.

## How to extend for new carriers

- Create a new class that implements the Carrier interface.
- Inject HttpClient and OAuthClient if needed.
- Map domain RateRequest → carrier API payload and parse response → RateQuote.
- Write integration tests with stubbed HTTP responses.
- No changes to required for RateService or models.
