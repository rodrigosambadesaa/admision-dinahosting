"use strict";

// Adaptador para el script de regresión Python. Ejecuta las clases productivas
// de la implementación Angular/TypeScript (dist/cli), no una segunda implementación.
const fs = require("node:fs");
const { CurrentMonthRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/current-month-range.provider.js");
const { CurrentYearRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/current-year-range.provider.js");
const { CustomRangeProvider } = require("../dist/cli/app/core/fibonacci/providers/custom-range.provider.js");
const { FibonacciRangeResolver } = require("../dist/cli/app/core/fibonacci/services/fibonacci-range.resolver.js");
const { FibonacciSequenceGenerator } = require("../dist/cli/app/core/fibonacci/services/fibonacci-sequence.generator.js");

const resolver = new FibonacciRangeResolver(new FibonacciSequenceGenerator());

function serialize(range) {
    return {
        range: range.toObject(),
        fibonacci_timestamps: resolver.resolve(range)
    };
}

function customCase({ id, start, end }) {
    let range;
    try {
        range = new CustomRangeProvider(start, end).range();
    } catch (error) {
        return { id, rejected: true, error: String(error.message) };
    }
    return { id, rejected: false, actual: serialize(range) };
}

const input = JSON.parse(fs.readFileSync(0, "utf8"));
const result = {
    cases: input.map(customCase),
    current_month: serialize(new CurrentMonthRangeProvider().range()),
    current_year: serialize(new CurrentYearRangeProvider().range())
};
process.stdout.write(JSON.stringify(result) + "\n");
