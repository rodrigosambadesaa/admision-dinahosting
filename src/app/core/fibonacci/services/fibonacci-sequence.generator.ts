import { SequenceGeneratorInterface } from '../contracts/range-provider.interface';
import { BigInteger } from '../math/big-integer';

export class FibonacciSequenceGenerator implements SequenceGeneratorInterface {
  generateUpTo(limit: BigInteger): BigInteger[] {
    if (limit.isNegative()) {
      return [];
    }

    const zero = BigInteger.zero();
    const one = BigInteger.one();
    const sequence: BigInteger[] = [zero];

    if (limit.compare(zero) === 0) {
      return sequence;
    }

    sequence.push(one);
    let previous = zero;
    let current = one;

    while (true) {
      const next = previous.add(current);

      if (next.compare(limit) > 0) {
        break;
      }

      sequence.push(next);
      previous = current;
      current = next;
    }

    return sequence;
  }
}
