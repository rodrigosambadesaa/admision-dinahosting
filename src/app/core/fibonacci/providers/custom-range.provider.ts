import { BigInteger } from '../math/big-integer';
import { DateRange } from '../model/date-range';
import { RangeBoundary } from '../model/range-boundary';
import { AbstractUtcRangeProvider } from './abstract-utc-range.provider';

export class CustomRangeProvider extends AbstractUtcRangeProvider {
  private static readonly BIGINT_PREFIX = 'ts:';

  constructor(
    private readonly startInput: string,
    private readonly endInput: string
  ) {
    super();
  }

  override name(): string {
    return 'custom_range';
  }

  override label(): string {
    return 'Rango personalizado';
  }

  override range(): DateRange {
    return new DateRange(
      this.parseBoundary(this.startInput),
      this.parseBoundary(this.endInput)
    );
  }

  private parseBoundary(rawValue: string): RangeBoundary {
    if (typeof rawValue !== 'string') {
      throw new Error('Each custom range value must be a non-empty string.');
    }

    const value = rawValue.trim();

    if (value === '') {
      throw new Error('Each custom range value must be a non-empty string.');
    }

    if (value.startsWith(CustomRangeProvider.BIGINT_PREFIX)) {
      const timestamp = this.parseSyntheticTimestamp(value);
      return new RangeBoundary(`ts:${timestamp}`, BigInteger.fromString(timestamp), 'synthetic-bigint');
    }

    const date = this.parseStrictUtc(value);

    return new RangeBoundary(
      this.formatUtc(date),
      BigInteger.fromInt(Math.floor(date.getTime() / 1000)),
      'UTC'
    );
  }

  private parseSyntheticTimestamp(value: string): string {
    const match = /^ts:([+-]?[0-9]{1,256})$/.exec(value);

    if (!match) {
      throw new Error(`Invalid synthetic timestamp "${value}". Expected format: ts:<bigint>.`);
    }

    return match[1];
  }
}
