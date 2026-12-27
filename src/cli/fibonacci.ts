import { RangeProviderInterface } from '../app/core/fibonacci/contracts/range-provider.interface';
import { CurrentMonthRangeProvider } from '../app/core/fibonacci/providers/current-month-range.provider';
import { CurrentYearRangeProvider } from '../app/core/fibonacci/providers/current-year-range.provider';
import { CustomRangeProvider } from '../app/core/fibonacci/providers/custom-range.provider';
import { FibonacciRangeResolver } from '../app/core/fibonacci/services/fibonacci-range.resolver';
import { FibonacciSequenceGenerator } from '../app/core/fibonacci/services/fibonacci-sequence.generator';

export class CliApplication {
  run(argv: string[]): number {
    try {
      const providers = this.buildProviders(argv);
      const resolver = new FibonacciRangeResolver(new FibonacciSequenceGenerator());
      const result: Record<string, { range: ReturnType<ReturnType<RangeProviderInterface['range']>['toObject']>; fibonacci_timestamps: string[] }> = {};

      for (const provider of providers) {
        const range = provider.range();
        result[provider.name()] = {
          range: range.toObject(),
          fibonacci_timestamps: resolver.resolve(range)
        };
      }

      process.stdout.write(`${JSON.stringify(result, null, 4)}\n`);
      return 0;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unexpected error.';
      process.stderr.write(`${message}\n${this.usage()}`);
      return 1;
    }
  }

  private buildProviders(argv: string[]): RangeProviderInterface[] {
    const args = argv.slice(2);

    if (args.length !== 2) {
      throw new Error('Two custom dates are required.');
    }

    for (const arg of args) {
      if (typeof arg !== 'string' || arg.trim() === '') {
        throw new Error('Each custom range value must be a non-empty string.');
      }
    }

    return [
      new CurrentMonthRangeProvider(),
      new CurrentYearRangeProvider(),
      new CustomRangeProvider(args[0], args[1])
    ];
  }

  private usage(): string {
    return (
      'Usage: npm run cli -- "2026-06-01 00:00:00" "2026-06-30 23:59:59"\n' +
      '   or: npm run cli -- "ts:12345678901234567890" "ts:12345678901234567999"\n'
    );
  }
}

if (require.main === module) {
  const exitCode = new CliApplication().run(process.argv);
  process.exit(exitCode);
}
