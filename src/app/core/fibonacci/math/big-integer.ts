export class BigInteger {
  private static readonly MAX_DIGITS = 256;
  private readonly value: string;

  private constructor(raw: string) {
    this.value = BigInteger.normalize(raw);
  }

  static zero(): BigInteger {
    return new BigInteger('0');
  }

  static one(): BigInteger {
    return new BigInteger('1');
  }

  static fromInt(value: number): BigInteger {
    if (!Number.isSafeInteger(value)) {
      throw new Error(`Invalid safe integer value "${value}".`);
    }

    return new BigInteger(String(value));
  }

  static fromString(value: string): BigInteger {
    if (
      typeof value !== 'string' ||
      value.length > BigInteger.MAX_DIGITS + 1 ||
      !/^[+-]?\d+$/.test(value) ||
      value.replace(/^[+-]/, '').length > BigInteger.MAX_DIGITS
    ) {
      throw new Error(`Invalid integer value "${value}".`);
    }

    return new BigInteger(value);
  }

  add(other: BigInteger): BigInteger {
    const [leftSign, leftAbs] = this.parts();
    const [rightSign, rightAbs] = other.parts();

    if (leftSign === rightSign) {
      const sum = BigInteger.addAbsolute(leftAbs, rightAbs);
      return new BigInteger(leftSign < 0 ? `-${sum}` : sum);
    }

    const comparison = BigInteger.compareAbsolute(leftAbs, rightAbs);

    if (comparison === 0) {
      return BigInteger.zero();
    }

    if (comparison > 0) {
      const diff = BigInteger.subtractAbsolute(leftAbs, rightAbs);
      return new BigInteger(leftSign < 0 ? `-${diff}` : diff);
    }

    const diff = BigInteger.subtractAbsolute(rightAbs, leftAbs);
    return new BigInteger(rightSign < 0 ? `-${diff}` : diff);
  }

  compare(other: BigInteger): number {
    const [leftSign, leftAbs] = this.parts();
    const [rightSign, rightAbs] = other.parts();

    if (leftSign !== rightSign) {
      return leftSign < rightSign ? -1 : 1;
    }

    const comparison = BigInteger.compareAbsolute(leftAbs, rightAbs);
    return leftSign < 0 ? -comparison : comparison;
  }

  isNegative(): boolean {
    return this.value.startsWith('-');
  }

  toString(): string {
    return this.value;
  }

  private parts(): [number, string] {
    if (this.isNegative()) {
      return [-1, this.value.slice(1)];
    }

    return [1, this.value];
  }

  private static normalize(raw: string): string {
    let sign = '';
    let body = raw;

    if (body.startsWith('+') || body.startsWith('-')) {
      sign = body.startsWith('-') ? '-' : '';
      body = body.slice(1);
    }

    const stripped = body.replace(/^0+/, '');

    if (stripped === '') {
      return '0';
    }

    return `${sign}${stripped}`;
  }

  private static compareAbsolute(left: string, right: string): number {
    if (left.length !== right.length) {
      return left.length < right.length ? -1 : 1;
    }

    if (left === right) {
      return 0;
    }

    return left < right ? -1 : 1;
  }

  private static addAbsolute(left: string, right: string): string {
    let carry = 0;
    let result = '';
    let leftIndex = left.length - 1;
    let rightIndex = right.length - 1;

    while (leftIndex >= 0 || rightIndex >= 0 || carry > 0) {
      const leftDigit = leftIndex >= 0 ? Number(left[leftIndex]) : 0;
      const rightDigit = rightIndex >= 0 ? Number(right[rightIndex]) : 0;
      const sum = leftDigit + rightDigit + carry;

      result = String(sum % 10) + result;
      carry = Math.floor(sum / 10);
      leftIndex -= 1;
      rightIndex -= 1;
    }

    return result;
  }

  private static subtractAbsolute(left: string, right: string): string {
    let borrow = 0;
    let result = '';
    let leftIndex = left.length - 1;
    let rightIndex = right.length - 1;

    while (leftIndex >= 0) {
      let leftDigit = Number(left[leftIndex]) - borrow;
      const rightDigit = rightIndex >= 0 ? Number(right[rightIndex]) : 0;

      if (leftDigit < rightDigit) {
        leftDigit += 10;
        borrow = 1;
      } else {
        borrow = 0;
      }

      result = String(leftDigit - rightDigit) + result;
      leftIndex -= 1;
      rightIndex -= 1;
    }

    return result.replace(/^0+/, '') || '0';
  }
}
