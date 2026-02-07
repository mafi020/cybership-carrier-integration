export type CountryCode = string;

export interface Address {
  name?: string;
  street1: string;
  street2?: string;
  city: string;
  state?: string;
  postalCode: string;
  country: CountryCode;
}

export interface Package {
  weightKg: number;
  lengthCm: number;
  widthCm: number;
  heightCm: number;
}

export interface RateRequest {
  origin: Address;
  destination: Address;
  packages: Package[];
  serviceLevel?: string;
  currency?: string;
}

export interface Money {
  amount: number;
  currency: string;
}

export interface RateQuote {
  carrier: string;
  serviceLevel: string;
  totalCharge: Money;
  estimatedDeliveryDays?: number;
}
