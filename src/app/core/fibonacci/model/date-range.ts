import { BigInteger } from '../math/big-integer';
import { RangeBoundary } from './range-boundary';

export interface DateRangeDto {
  start: string;
  end: string;
  timezone: string;
  start_timestamp: string;
  end_timestamp: string;
}

export class DateRange {
  private readonly start: RangeBoundary;
  private readonly end: RangeBoundary;

  constructor(start: RangeBoundary, end: RangeBoundary) {
    if (start.timestamp().compare(end.timestamp()) > 0) {
      this.start = end;
      this.end = start;
    } else {
      this.start = start;
      this.end = end;
    }
  }

  static fromDateTimes(start: Date, end: Date, formatUtc: (date: Date) => string): DateRange {
    return new DateRange(
      new RangeBoundary(
        formatUtc(start),
        BigInteger.fromInt(Math.floor(start.getTime() / 1000)),
        'UTC'
      ),
      new RangeBoundary(
        formatUtc(end),
        BigInteger.fromInt(Math.floor(end.getTime() / 1000)),
        'UTC'
      )
    );
  }

  static fromTimestampStrings(start: string, end: string): DateRange {
    return new DateRange(
      new RangeBoundary(`ts:${start}`, BigInteger.fromString(start), 'synthetic-bigint'),
      new RangeBoundary(`ts:${end}`, BigInteger.fromString(end), 'synthetic-bigint')
    );
  }

  startBoundary(): RangeBoundary {
    return this.start;
  }

  endBoundary(): RangeBoundary {
    return this.end;
  }

  startTimestamp(): BigInteger {
    return this.start.timestamp();
  }

  endTimestamp(): BigInteger {
    return this.end.timestamp();
  }

  timezone(): string {
    return this.start.timezone() === this.end.timezone()
      ? this.start.timezone()
      : `${this.start.timezone()} -> ${this.end.timezone()}`;
  }

  toObject(): DateRangeDto {
    return {
      start: this.start.label(),
      end: this.end.label(),
      timezone: this.timezone(),
      start_timestamp: this.startTimestamp().toString(),
      end_timestamp: this.endTimestamp().toString()
    };
  }
}
