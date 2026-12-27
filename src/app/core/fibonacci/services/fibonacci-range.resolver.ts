import { SequenceGeneratorInterface } from '../contracts/range-provider.interface';
import { DateRange } from '../model/date-range';

export class FibonacciRangeResolver {
  constructor(private readonly generator: SequenceGeneratorInterface) {}

  resolve(range: DateRange): string[] {
    const sequence = this.generator.generateUpTo(range.endTimestamp());

    return sequence
      .filter(
        (value) =>
          value.compare(range.startTimestamp()) >= 0 &&
          value.compare(range.endTimestamp()) <= 0
      )
      .map((value) => value.toString());
  }
}
