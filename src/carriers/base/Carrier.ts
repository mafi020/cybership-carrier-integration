import { RateQuote, RateRequest } from "../../domain/model";

export interface Carrier {
  readonly name: string;

  getRates(request: RateRequest): Promise<RateQuote[]>;
}
