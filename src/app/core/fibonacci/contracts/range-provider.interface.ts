import { BigInteger } from '../math/big-integer';
import { DateRange } from '../model/date-range';

export interface RangeProviderInterface {
  name(): string;
  label(): string;
  range(): DateRange;
}

export interface SequenceGeneratorInterface {
  generateUpTo(limit: BigInteger): BigInteger[];
}
