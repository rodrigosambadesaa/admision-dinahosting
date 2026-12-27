import { DateRange } from '../model/date-range';
import { AbstractUtcRangeProvider } from './abstract-utc-range.provider';

export class CurrentYearRangeProvider extends AbstractUtcRangeProvider {
  constructor(private readonly nowFactory: () => Date = () => new Date()) {
    super();
  }

  override name(): string {
    return 'current_year';
  }

  override label(): string {
    return 'Año actual';
  }

  override range(): DateRange {
    const now = this.nowFactory();
    const year = now.getUTCFullYear();
    const start = new Date(Date.UTC(year, 0, 1, 0, 0, 0));
    const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));

    return DateRange.fromDateTimes(start, end, (date) => this.formatUtc(date));
  }
}
