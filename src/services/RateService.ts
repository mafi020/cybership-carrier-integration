import { RateRequestSchema } from "../domain/schemas";
import { Carrier } from "../carriers/base/Carrier";
import { RateQuote } from "../domain/model";

export class RateService {
  constructor(private readonly carrier: Carrier) {}

  async getRates(request: unknown): Promise<RateQuote[]> {
    const parsedRequest = RateRequestSchema.parse(request);
    return this.carrier.getRates(parsedRequest);
  }
}
