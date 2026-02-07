export interface UpsRateRequest {
  PickupType?: string;
  Shipment: {
    Shipper: {
      Address: {
        City: string;
        StateProvinceCode?: string;
        PostalCode: string;
        CountryCode: string;
      };
    };
    ShipTo: {
      Address: {
        City: string;
        StateProvinceCode?: string;
        PostalCode: string;
        CountryCode: string;
      };
    };
    Package: Array<{
      PackagingType: { Code: string };
      Dimensions: { Length: string; Width: string; Height: string };
      PackageWeight: { UnitOfMeasurement: { Code: string }; Weight: string };
    }>;
  };
}

export interface UpsRateResponse {
  RatedShipment?: Array<{
    Service: { Code: string; Description: string };
    TotalCharges: { CurrencyCode: string; MonetaryValue: string };
    GuaranteedDaysToDelivery?: string;
  }>;
}
