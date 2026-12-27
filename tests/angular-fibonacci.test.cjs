"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const { BigInteger } = require("../dist/cli/app/core/fibonacci/math/big-integer.js");
const { DateRange } = require("../dist/cli/app/core/fibonacci/model/date-range.js");
const { CurrentMonthRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/current-month-range.provider.js");
const { CurrentYearRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/current-year-range.provider.js");
const { CustomRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/custom-range.provider.js");
const { FibonacciSequenceGenerator } = require("../dist/cli/app/core/fibonacci/services/fibonacci-sequence.generator.js");
const { FibonacciRangeResolver } = require("../dist/cli/app/core/fibonacci/services/fibonacci-range.resolver.js");

test("BigInteger normalization, arbitrary-precision arithmetic and limits", () => {
  assert.equal(BigInteger.fromString("-0000").toString(), "0");
  assert.equal(BigInteger.fromString("+00042").toString(), "42");
  assert.equal(BigInteger.fromString("-0002").toString(), "-2");
  assert.throws(() => BigInteger.fromString("1e3"));
  assert.throws(() => BigInteger.fromString("9".repeat(257)));
  assert.equal(
    BigInteger.fromString("99999999999999999999").add(BigInteger.fromInt(1)).toString(),
    "100000000000000000000"
  );
  assert.equal(BigInteger.fromString("-3").add(BigInteger.fromInt(2)).toString(), "-1");
  assert.equal(BigInteger.fromString("-000").compare(BigInteger.fromInt(0)), 0);
  assert.equal(
    BigInteger.fromString("9".repeat(80) + "9").compare(BigInteger.fromString("9".repeat(80) + "8")),
    1
  );
});

test("Fibonacci sequences, inclusive bounds, reversed ranges and F(100)", () => {
  const generator = new FibonacciSequenceGenerator();
  assert.deepEqual(
    generator.generateUpTo(BigInteger.fromInt(13)).map((v) => v.toString()),
    ["0", "1", "1", "2", "3", "5", "8", "13"]
  );
  assert.deepEqual(generator.generateUpTo(BigInteger.fromInt(-1)), []);
  assert.deepEqual(
    generator.generateUpTo(BigInteger.fromInt(0)).map((v) => v.toString()),
    ["0"]
  );

  const resolver = new FibonacciRangeResolver(generator);
  assert.deepEqual(resolver.resolve(DateRange.fromTimestampStrings("5", "13")), ["5", "8", "13"]);
  assert.deepEqual(resolver.resolve(DateRange.fromTimestampStrings("13", "5")), ["5", "8", "13"]);

  const f100 = "354224848179261915075";
  assert.deepEqual(resolver.resolve(DateRange.fromTimestampStrings(f100, f100)), [f100]);
  assert.deepEqual(resolver.resolve(DateRange.fromTimestampStrings("-50", "-1")), []);
});

test("Strict UTC dates, leap years, 0000-0099 and range providers", () => {
  const provider = new CustomRangeProvider("2024-02-29 00:00:00", "2024-02-29 23:59:59");
  const range = provider.range().toObject();
  assert.equal(range.timezone, "UTC");
  assert.equal(range.start, "2024-02-29 00:00:00");
  assert.equal(range.start_timestamp, "1709164800");

  const earlyRange = new CustomRangeProvider("0001-01-01 00:00:00", "1970-01-01 00:00:00").range().toObject();
  assert.equal(earlyRange.start_timestamp, "-62135596800");
  assert.equal(earlyRange.end_timestamp, "0");

  for (const invalid of [
    "2023-02-29 00:00:00",
    "2024-02-30 00:00:00",
    "2024-01-01 24:00:00",
    "2024-1-01 00:00:00",
    "2024-01-01T00:00:00",
    "2024-01-01 00:00:00 junk",
    "ts:" + "9".repeat(257)
  ]) {
    assert.throws(() => new CustomRangeProvider(invalid, "2024-02-29 00:00:00").range(), invalid);
  }

  const swapped = new CustomRangeProvider("ts:13", "ts:5").range().toObject();
  assert.equal(swapped.start_timestamp, "5");
  assert.equal(swapped.end_timestamp, "13");

  const month = new CurrentMonthRangeProvider().range();
  assert.ok(month.startTimestamp().compare(month.endTimestamp()) <= 0);
  const year = new CurrentYearRangeProvider().range();
  assert.ok(year.startTimestamp().compare(year.endTimestamp()) <= 0);
});

test("Angular CLI JSON contract matches original PHP CLI contract", () => {
  const cliScript = path.resolve(__dirname, "../dist/cli/cli/fibonacci.js");
  const stdout = execFileSync(process.execPath, [cliScript, "ts:5", "ts:13"], { encoding: "utf-8" });
  const payload = JSON.parse(stdout);

  assert.deepEqual(payload.custom_range.fibonacci_timestamps, ["5", "8", "13"]);
  assert.ok(payload.current_month && payload.current_year);
  assert.equal(payload.current_month.range.timezone, "UTC");
  assert.equal(payload.current_year.range.timezone, "UTC");
});
