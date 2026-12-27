import { Injectable } from '@angular/core';
import { RangeProviderInterface } from '../contracts/range-provider.interface';
import { DateRangeDto } from '../model/date-range';
import { CurrentMonthRangeProvider } from '../providers/current-month-range.provider';
import { CurrentYearRangeProvider } from '../providers/current-year-range.provider';
import { CustomRangeProvider } from '../providers/custom-range.provider';
import { FibonacciRangeResolver } from './fibonacci-range.resolver';
import { FibonacciSequenceGenerator } from './fibonacci-sequence.generator';

export interface FibonacciGroupResult {
  key: string;
  label: string;
  range: DateRangeDto;
  fibonacci_timestamps: string[];
}

export type FibonacciJsonReport = Record<
  string,
  {
    range: DateRangeDto;
    fibonacci_timestamps: string[];
  }
>;

export interface FibonacciCalculationResult {
  groups: FibonacciGroupResult[];
  jsonReport: FibonacciJsonReport;
}

@Injectable({
  providedIn: 'root'
})
export class FibonacciEngineService {
  private readonly resolver = new FibonacciRangeResolver(new FibonacciSequenceGenerator());

  calculate(startInput: string, endInput: string): FibonacciCalculationResult {
    const providers: RangeProviderInterface[] = [
      new CurrentMonthRangeProvider(),
      new CurrentYearRangeProvider(),
      new CustomRangeProvider(startInput, endInput)
    ];

    const groups: FibonacciGroupResult[] = [];
    const jsonReport: FibonacciJsonReport = {};

    for (const provider of providers) {
      const range = provider.range();
      const rangeDto = range.toObject();
      const values = this.resolver.resolve(range);

      groups.push({
        key: provider.name(),
        label: provider.label(),
        range: rangeDto,
        fibonacci_timestamps: values
      });

      jsonReport[provider.name()] = {
        range: rangeDto,
        fibonacci_timestamps: values
      };
    }

    return { groups, jsonReport };
  }
}
