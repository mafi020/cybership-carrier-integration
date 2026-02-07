import { Carrier } from "../base/Carrier";
import { HttpClient } from "../../infrastructure/http/HttpClient";
import { OAuthClient } from "../../infrastructure/auth/OAuthClient";
import { CarrierError } from "../../domain/errors";
import { UpsRateRequest, UpsRateResponse } from "./upsTypes";
import { RateQuote, RateRequest } from "../../domain/model";

export class UpsCarrier implements Carrier {
  readonly name = "UPS";

  constructor(
    private readonly http: HttpClient,
    private readonly auth: OAuthClient,
  ) {}

  async getRates(request: RateRequest): Promise<RateQuote[]> {
    const token = await this.auth.getToken();

    const upsRequest: UpsRateRequest = this.buildUpsRequest(request);

    let upsResponse: UpsRateResponse;
    try {
      const res = await this.http.request<UpsRateResponse>({
        method: "POST",
        url: "https://onlinetools.ups.com/ship/v1/rating/Rate",
        headers: {
          Authorization: `Bearer ${token.accessToken}`,
          "Content-Type": "application/json",
        },
        body: upsRequest,
        timeoutMs: 10_000,
      });

      upsResponse = res.data;
    } catch (err: any) {
      if (err.message.includes("timeout")) {
        throw err;
      }
      throw new CarrierError(
        this.name,
        "UPSTREAM_ERROR",
        true,
        "UPS API call failed",
        err,
      );
    }

    // parse resonse to simulate same structure
    return this.parseUpsResponse(upsResponse);
  }

  private buildUpsRequest(request: RateRequest): UpsRateRequest {
    return {
      Shipment: {
        Shipper: {
          Address: {
            City: request.origin.city,
            StateProvinceCode: request.origin.state,
            PostalCode: request.origin.postalCode,
            CountryCode: request.origin.country,
          },
        },
        ShipTo: {
          Address: {
            City: request.destination.city,
            StateProvinceCode: request.destination.state,
            PostalCode: request.destination.postalCode,
            CountryCode: request.destination.country,
          },
        },
        Package: request.packages.map((pkg) => ({
          PackagingType: { Code: "02" },
          Dimensions: {
            Length: pkg.lengthCm.toString(),
            Width: pkg.widthCm.toString(),
            Height: pkg.heightCm.toString(),
          },
          PackageWeight: {
            UnitOfMeasurement: { Code: "KGS" },
            Weight: pkg.weightKg.toString(),
          },
        })),
      },
    };
  }

  private parseUpsResponse(response: UpsRateResponse): RateQuote[] {
    if (!response.RatedShipment) return [];

    return response.RatedShipment.map((shipment) => ({
      carrier: this.name,
      serviceLevel: shipment.Service.Description,
      totalCharge: {
        amount: parseFloat(shipment.TotalCharges.MonetaryValue),
        currency: shipment.TotalCharges.CurrencyCode,
      },
      estimatedDeliveryDays: shipment.GuaranteedDaysToDelivery
        ? parseInt(shipment.GuaranteedDaysToDelivery)
        : undefined,
    }));
  }
}
