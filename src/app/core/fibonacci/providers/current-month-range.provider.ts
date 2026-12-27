import { DateRange } from '../model/date-range';
import { AbstractUtcRangeProvider } from './abstract-utc-range.provider';

export class CurrentMonthRangeProvider extends AbstractUtcRangeProvider {
  constructor(private readonly nowFactory: () => Date = () => new Date()) {
    super();
  }

  override name(): string {
    return 'current_month';
  }

  override label(): string {
    return 'Mes actual';
  }

  override range(): DateRange {
    const now = this.nowFactory();
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0));
    const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59));

    return DateRange.fromDateTimes(start, end, (date) => this.formatUtc(date));
  }
}
