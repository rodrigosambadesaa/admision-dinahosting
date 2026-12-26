#!/usr/bin/env python3
"""Regresión de los 1.010 intervalos históricos con un oráculo independiente.

No requiere paquetes externos. Los resultados históricos no se usan como
resultado de ejecución: se recalculan y se ejecuta el código PHP/JS actual.
"""
import argparse
import calendar
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "docs/resultados-pruebas/pruebas_admision_dinahosting.txt"
EPOCH = datetime(1970, 1, 1, tzinfo=timezone.utc)
DATE_FORMAT = "%Y-%m-%d %H:%M:%S"
DATE_RE = re.compile(r"[0-9]{4}-[0-9]{2}-[0-9]{2} [0-9]{2}:[0-9]{2}:[0-9]{2}")
ROW_RE = re.compile(
    r"(?P<id>[0-9]+) \| (?P<category>[^|]+) \| (?P<start>.*?) -> (?P<end>.*?)"
    r" \| Esperado: (?P<expected>.*?) \| JS: .*"
)
CATEGORIES = {
    "Mes completo": 132, "Mes invertido": 132, "Especial": 9,
    "Límite exacto": 216, "Aleatorio": 500, "Inválido": 10, "Adicional": 11,
}


@dataclass(frozen=True)
class Case:
    id: int
    category: str
    start: str
    end: str


def timestamp(text):
    """Conversión exacta a segundos UTC sin aritmética de punto flotante."""
    if not DATE_RE.fullmatch(text):
        raise ValueError(f"Fecha no válida: {text!r}")
    delta = datetime.strptime(text, DATE_FORMAT).replace(tzinfo=timezone.utc) - EPOCH
    return delta.days * 86400 + delta.seconds


def fibonacci_between(lower, upper):
    """Oráculo: enteros nativos de precisión arbitraria; límites inclusivos."""
    result = []
    a, b = 0, 1
    while a <= upper:
        if a >= lower:
            result.append(str(a))
        a, b = b, a + b
    return result


def expected_section(start, end, engine):
    boundaries = sorted(((timestamp(start), start), (timestamp(end), end)))
    (lower, first), (upper, last) = boundaries
    suffix = " UTC" if engine == "javascript" else ""
    return {
        "range": {
            "start": first + suffix,
            "end": last + suffix,
            "timezone": "UTC",
            "start_timestamp": str(lower),
            "end_timestamp": str(upper),
        },
        "fibonacci_timestamps": fibonacci_between(lower, upper),
    }


def oracle(case, engine):
    try:
        return expected_section(case.start, case.end, engine)
    except ValueError:
        return None


def load_cases(path=FIXTURE):
    """Lee entradas y comprueba la integridad lógica del inventario histórico."""
    cases = []
    for line in path.read_text(encoding="utf-8").splitlines():
        match = ROW_RE.fullmatch(line)
        if not match:
            if re.match(r"[0-9]+ \|", line):
                raise ValueError(f"Fila histórica mal formada: {line[:100]}")
            continue
        case = Case(int(match["id"]), match["category"], match["start"], match["end"])
        expected = oracle(case, "php")
        recorded = match["expected"]
        invalid = expected is None
        if invalid != (case.category == "Inválido"):
            raise ValueError(f"Caso {case.id}: categoría incompatible con el oráculo")
        if invalid:
            if recorded != "RECHAZAR":
                raise ValueError(f"Caso {case.id}: rechazo histórico inconsistente")
        elif json.loads(recorded) != [int(n) for n in expected["fibonacci_timestamps"]]:
            raise ValueError(f"Caso {case.id}: resultado histórico distinto del oráculo")
        cases.append(case)
    if [case.id for case in cases] != list(range(1, 1011)):
        raise ValueError("Se esperaban exactamente los identificadores 1 a 1010 en orden")
    if Counter(case.category for case in cases) != CATEGORIES:
        raise ValueError("La distribución de categorías no coincide con la original")
    return cases


def automatic_expected(kind, instant, engine):
    year, month = instant.year, instant.month
    if kind == "current_month":
        start = f"{year:04d}-{month:02d}-01 00:00:00"
        end = f"{year:04d}-{month:02d}-{calendar.monthrange(year, month)[1]:02d} 23:59:59"
    elif kind == "current_year":
        start, end = f"{year:04d}-01-01 00:00:00", f"{year:04d}-12-31 23:59:59"
    else:
        raise ValueError(f"Sección automática desconocida: {kind}")
    return expected_section(start, end, engine)


def check_automatic(payload, kind, before, after, engine):
    # La prueba sigue siendo válida si el proceso cruza medianoche UTC
    # al finalizar el mes o el año.
    options = [automatic_expected(kind, instant, engine) for instant in (before, after)]
    actual = payload.get(kind)
    return {
        "ok": actual in options,
        "expected": options[0] if options[0] == options[1] else options,
        "actual": actual,
    }


def command(argv, *, input_text=None, timeout=15):
    before = datetime.now(timezone.utc)
    result = subprocess.run(
        argv, input=input_text, capture_output=True, text=True, encoding="utf-8",
        cwd=ROOT, timeout=timeout, check=False,
    )
    after = datetime.now(timezone.utc)
    return result, before, after


def record(case, expected, actual, ok):
    return {
        "id": case.id, "category": case.category, "start": case.start, "end": case.end,
        "expected": expected, "actual": actual, "ok": ok,
    }


def run_php(cases, binary):
    records, automatic = [], []
    for case in cases:
        expected = oracle(case, "php")
        process, before, after = command([binary, str(ROOT / "PHP/fibonacci.php"), case.start, case.end])
        actual = {"exit_code": process.returncode, "stderr": process.stderr}
        if expected is None:
            actual["stdout"] = process.stdout
            ok = (process.returncode == 1 and not process.stdout.strip()
                  and process.stderr.startswith(("Invalid UTC date", "Invalid date")))
        else:
            try:
                payload = json.loads(process.stdout)
                if not isinstance(payload, dict):
                    raise ValueError("La salida JSON no es un objeto")
            except ValueError:
                payload = {}
                actual["stdout"] = process.stdout
            actual["payload"] = payload
            ok = (process.returncode == 0 and not process.stderr.strip()
                  and payload.get("custom_range") == expected)
            for kind in ("current_month", "current_year"):
                automatic.append({
                    "id": case.id, "section": kind,
                    **check_automatic(payload, kind, before, after, "php"),
                })
        records.append(record(case, expected, actual, ok))
    return records, automatic


def run_javascript(cases, binary):
    inputs = [{"id": c.id, "start": c.start, "end": c.end} for c in cases]
    process, before, after = command(
        [binary, str(ROOT / "tests/fibonacci_replay_node.cjs")],
        input_text=json.dumps(inputs), timeout=60,
    )
    if process.returncode != 0 or process.stderr.strip():
        raise RuntimeError(f"Error en el adaptador Node (código {process.returncode}): {process.stderr}")
    payload = json.loads(process.stdout)
    rows = payload["cases"]
    if [row["id"] for row in rows] != [case.id for case in cases]:
        raise ValueError("Node no devolvió todos los casos en el orden esperado")
    records = []
    for case, row in zip(cases, rows):
        expected = oracle(case, "javascript")
        if expected is None:
            ok = (row.get("rejected") is True
                  and row.get("error", "").startswith(("Usa ", "La fecha indicada")))
        else:
            ok = row.get("rejected") is False and row.get("actual") == expected
        records.append(record(case, expected, row, ok))
    automatic = [
        {"section": kind, **check_automatic(payload, kind, before, after, "javascript")}
        for kind in ("current_month", "current_year")
    ]
    return records, automatic


def summarize(engine, records, automatic):
    passed = sum(row["ok"] for row in records)
    auto_passed = sum(row["ok"] for row in automatic)
    print(f"{engine}: {passed}/{len(records)} casos; "
          f"{auto_passed}/{len(automatic)} comprobaciones automáticas")
    for category in CATEGORIES:
        group = [row for row in records if row["category"] == category]
        print(f"  {category}: {sum(row['ok'] for row in group)}/{len(group)}")
    for row in records:
        if not row["ok"]:
            print(f"  FALLO caso {row['id']:04d}: {row['start']} -> {row['end']}", file=sys.stderr)
    for row in automatic:
        if not row["ok"]:
            print(f"  FALLO automático: {row['section']} (caso {row.get('id', '-')})", file=sys.stderr)
    return {
        "passed": passed, "total": len(records), "automatic_passed": auto_passed,
        "automatic_total": len(automatic), "cases": records, "automatic": automatic,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--engine", choices=("all", "php", "javascript"), default="all")
    parser.add_argument("--output", type=Path, help="Guardar JSON detallado en un archivo nuevo")
    args = parser.parse_args()
    engines = ("php", "javascript") if args.engine == "all" else (args.engine,)
    binaries = {"php": shutil.which("php"), "javascript": shutil.which("node")}
    missing = [engine for engine in engines if not binaries[engine]]
    if missing:
        parser.error("Ejecutable no disponible para: " + ", ".join(missing))
    if args.output and args.output.exists():
        parser.error(f"El archivo de salida ya existe: {args.output}")
    try:
        cases = load_cases()
        results = {}
        for engine in engines:
            runner = run_php if engine == "php" else run_javascript
            records, automatic = runner(cases, binaries[engine])
            results[engine] = summarize(engine, records, automatic)
        failed = any(r["passed"] != r["total"] or r["automatic_passed"] != r["automatic_total"]
                     for r in results.values())
        if args.output:
            with args.output.open("x", encoding="utf-8") as file:
                json.dump({"executed_at_utc": datetime.now(timezone.utc).isoformat(),
                           "engines": results}, file, ensure_ascii=False, indent=2)
                file.write("\n")
        return int(failed)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
        print(f"No se pudo completar la batería: {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
