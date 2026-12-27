"""Pruebas del propio oráculo y del inventario de regresión."""
import unittest
from datetime import datetime, timezone

from replay_fibonacci import (
    Case, automatic_expected, check_automatic, expected_section,
    fibonacci_between, load_cases, oracle, timestamp,
)


class ReplayOracleTest(unittest.TestCase):
    def test_inventory(self):
        cases = load_cases()
        self.assertEqual(len(cases), 1010)
        self.assertEqual(sum(oracle(c, "angular") is None for c in cases), 10)

    def test_epoch_and_inclusive_fibonacci(self):
        self.assertEqual(timestamp("1969-12-31 23:59:59"), -1)
        self.assertEqual(timestamp("1970-01-01 00:00:00"), 0)
        self.assertEqual(fibonacci_between(-1, 2), ["0", "1", "1", "2"])
        self.assertEqual(fibonacci_between(1, 1), ["1", "1"])
        self.assertEqual(fibonacci_between(-4, -1), [])

    def test_normalization_and_labels(self):
        start, end = "1970-01-01 00:00:02", "1970-01-01 00:00:01"
        angular = expected_section(start, end, "angular")
        js = expected_section(start, end, "javascript")
        self.assertEqual(angular["range"]["start"], end)
        self.assertEqual(angular["range"]["end"], start)
        self.assertEqual(js["range"]["start"], end + " UTC")
        self.assertEqual(angular["fibonacci_timestamps"], ["1", "1", "2"])

    def test_invalid_calendar_and_format(self):
        for start in ("2023-02-29 00:00:00", "2026-01-01T00:00:00", "2026-01-01 24:00:00"):
            with self.subTest(start=start):
                self.assertIsNone(oracle(Case(1, "Inválido", start, "2026-01-01 00:00:00"), "angular"))

    def test_automatic_boundaries_and_rollover(self):
        before = datetime(2024, 2, 29, 23, 59, 59, tzinfo=timezone.utc)
        after = datetime(2024, 3, 1, tzinfo=timezone.utc)
        february = automatic_expected("current_month", before, "angular")
        march = automatic_expected("current_month", after, "angular")
        self.assertEqual(february["range"]["end"], "2024-02-29 23:59:59")
        for actual in (february, march):
            self.assertTrue(check_automatic({"current_month": actual}, "current_month",
                                            before, after, "angular")["ok"])
        self.assertFalse(check_automatic({}, "current_month", before, after, "angular")["ok"])


if __name__ == "__main__":
    unittest.main()
