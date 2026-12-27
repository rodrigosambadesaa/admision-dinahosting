import { RangeProviderInterface } from '../contracts/range-provider.interface';
import { DateRange } from '../model/date-range';

export abstract class AbstractUtcRangeProvider implements RangeProviderInterface {
  abstract name(): string;
  abstract label(): string;
  abstract range(): DateRange;

  protected formatUtc(date: Date): string {
    const pad = (value: number, width = 2): string => String(value).padStart(width, '0');
    const year = pad(date.getUTCFullYear(), 4);
    const month = pad(date.getUTCMonth() + 1);
    const day = pad(date.getUTCDate());
    const hours = pad(date.getUTCHours());
    const minutes = pad(date.getUTCMinutes());
    const seconds = pad(date.getUTCSeconds());

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }

  protected parseStrictUtc(value: string): Date {
    const match = /^([0-9]{4})-([0-9]{2})-([0-9]{2}) ([0-9]{2}):([0-9]{2}):([0-9]{2})$/.exec(value);

    if (!match) {
      throw new Error('Invalid UTC date. Expected exactly Y-m-d H:i:s.');
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const hour = Number(match[4]);
    const minute = Number(match[5]);
    const second = Number(match[6]);

    const date = new Date(0);
    // Avoid Date.UTC(0..99, ...) shifting years 0000-0099 to 1900-1999.
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(hour, minute, second, 0);

    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day ||
      date.getUTCHours() !== hour ||
      date.getUTCMinutes() !== minute ||
      date.getUTCSeconds() !== second
    ) {
      throw new Error(`Invalid date "${value}". Expected format: Y-m-d H:i:s in UTC.`);
    }

    return date;
  }
}
