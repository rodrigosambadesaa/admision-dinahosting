import { BigInteger } from '../math/big-integer';

export class RangeBoundary {
  constructor(
    private readonly _label: string,
    private readonly _timestamp: BigInteger,
    private readonly _timezone: string
  ) {}

  label(): string {
    return this._label;
  }

  timestamp(): BigInteger {
    return this._timestamp;
  }

  timezone(): string {
    return this._timezone;
  }
}
