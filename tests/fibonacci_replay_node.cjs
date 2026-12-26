"use strict";

// Adaptador para el script de regresión Python. Ejecuta las clases productivas,
// no una segunda implementación de Fibonacci.
const fs = require("node:fs");
const {
    CurrentMonthRangeProvider, CurrentYearRangeProvider, CustomRangeProvider,
    FibonacciRangeResolver, FibonacciSequenceGenerator, sanitizeDateInput
} = require("../JAVASCRIPT/fibonacci.js");

const resolver = new FibonacciRangeResolver(new FibonacciSequenceGenerator());

function serialize(range) {
    return {
        range: {
            start: range.startLabel,
            end: range.endLabel,
            timezone: range.timezone,
            start_timestamp: String(range.startTimestamp),
            end_timestamp: String(range.endTimestamp)
        },
        fibonacci_timestamps: resolver.resolve(range).map(String)
    };
}

function customCase({ id, start, end }) {
    let range;
    try {
        range = new CustomRangeProvider(
            sanitizeDateInput(start), sanitizeDateInput(end)
        ).getRange();
    } catch (error) {
        return { id, rejected: true, error: String(error.message) };
    }
    // Un error del resolver no se puede confundir con una entrada inválida.
    return { id, rejected: false, actual: serialize(range) };
}

const input = JSON.parse(fs.readFileSync(0, "utf8"));
const result = {
    cases: input.map(customCase),
    current_month: serialize(new CurrentMonthRangeProvider().getRange()),
    current_year: serialize(new CurrentYearRangeProvider().getRange())
};
process.stdout.write(JSON.stringify(result) + "\n");
