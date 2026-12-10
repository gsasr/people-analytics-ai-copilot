"""Independent SQLite + Python oracle. Checks worker-event rollups before metric parity."""
import csv
import hashlib
import json
import math
import sqlite3
import statistics
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "site/data.json"
ABS = 1e-8
REL = 1e-10


def check(left, right, context):
    if left is None or right is None:
        assert left is right, (context, left, right)
    else:
        assert math.isclose(left, right, abs_tol=ABS, rel_tol=REL), (context, left, right)


def audit_worker_rollups(path, data):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    db.executescript("""
    CREATE TABLE workers(month TEXT, unit TEXT, id INTEGER, hired INTEGER, hired_this_month INTEGER,
      family TEXT, seniority TEXT, salary INTEGER, fte INTEGER, event TEXT, mobility INTEGER,
      scheduled INTEGER, lost INTEGER, overtime INTEGER, payroll INTEGER, PRIMARY KEY (month, id));
    """)
    with path.open(encoding="utf-8", newline="") as stream:
        reader = csv.reader(stream)
        next(reader)
        db.executemany("INSERT INTO workers VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
                       (tuple(None if i == 12 and value == "" else value for i, value in enumerate(row))
                        for row in reader))
    totals = db.execute("""
        SELECT month, unit, SUM(hired_this_month) hires, SUM(NOT hired_this_month) opening,
          SUM(event='') headcount, SUM(CASE WHEN event='' THEN fte ELSE 0 END) fte,
          SUM(event='voluntary') voluntary, SUM(event='involuntary') involuntary, SUM(mobility) mobility,
          SUM(scheduled) scheduled, SUM(CASE WHEN lost IS NOT NULL THEN scheduled ELSE 0 END) covered,
          SUM(lost) lost, SUM(overtime) overtime, SUM(payroll) payroll,
          SUM(CASE WHEN event='voluntary' THEN salary ELSE 0 END) exitSalary,
          SUM(event='' AND seniority='Liderança') managers,
          SUM(event='' AND NOT hired_this_month) retained
        FROM workers GROUP BY month, unit
    """).fetchall()
    indexed = {(r["month"], r["unit"]): r for r in data["rows"]}
    for row in totals:
        public = indexed[row["month"], row["unit"]]
        for key in set(row.keys()) - {"month", "unit"}:
            assert row[key] == public[key], (key, tuple(row), public)
    for dim, column in [("Família", "family"), ("Senioridade", "seniority")]:
        # Column names come exclusively from the fixed tuple above.
        query = f"SELECT month, unit, {column}, COUNT(*) FROM workers WHERE event='' GROUP BY 1,2,3 HAVING COUNT(*) >= ?"
        expected = {tuple(row) for row in db.execute(query, (15,))}
        actual = {(r["month"], r["unit"], r["label"], r["count"]) for r in data["segments"] if r["dimension"] == dim}
        assert actual == expected, (dim, actual ^ expected)
    missing, workers = db.execute("SELECT SUM(lost IS NULL), COUNT(*) FROM workers").fetchone()
    distinct = db.execute("SELECT COUNT(DISTINCT id) FROM workers").fetchone()[0]
    assert db.execute("SELECT COUNT(*) FROM workers WHERE lost > scheduled OR salary <= 0 OR fte NOT IN(60,80,100)").fetchone()[0] == 0
    return {"worker_months": workers, "fictional_distinct_ids": distinct, "missing_absence_records": missing,
            "rollup_cells": len(totals) * (len(totals[0].keys()) - 2), "published_segment_cells": len(data["segments"])}


def make_reference(data):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    columns = list(data["rows"][0])
    db.execute("CREATE TABLE monthly(" + ",".join(columns) + ", PRIMARY KEY(month,unit))")
    db.executemany("INSERT INTO monthly VALUES (" + ",".join("?" for _ in columns) + ")",
                   ([row[key] for key in columns] for row in data["rows"]))
    return db


def reference(db, scope):
    sql = """
    WITH scoped AS (
      SELECT * FROM monthly WHERE month BETWEEN :from AND :to AND (:unit='Todas' OR unit=:unit)
    ), sums AS (
      SELECT COUNT(DISTINCT month) n, SUM(opening) op, SUM(headcount) hc, SUM(fte) ft,
        SUM(voluntary) v, SUM(involuntary) inv, SUM(retained) ret, SUM(mobility) mob,
        SUM(scheduled) sched, SUM(covered) cov, SUM(lost) lst, SUM(overtime) ot,
        SUM(filled) jobs, SUM(vacancyDays) days, SUM(payroll) pay, SUM(exitSalary) exsal,
        SUM(revenue) rev, SUM(expenses) exp, SUM(output) out,
        MIN(month) fst, MAX(month) lstmo FROM scoped
    ), closing AS (
      SELECT SUM(headcount) hc, SUM(managers) lead, SUM(fte) ft, SUM(revenue) rev
      FROM scoped WHERE month=(SELECT lstmo FROM sums)
    )
    SELECT closing.hc headcount, closing.ft / 100.0 fte, sums.v * 2.0 * n / (op + sums.hc) voluntary,
      inv * 2.0 * n / (op + sums.hc) involuntary, 1.0 * lst / cov absence, 1.0 * cov / sched coverage,
      1.0 * ret / op retention, mob * 2.0 * n / (op + sums.hc) mobility, 1.0 * days / jobs timeToFill,
      pay payroll, sums.rev revenue, sums.rev * 100.0 * n / sums.ft revenueFte,
      exsal * 3 turnoverCost, lst lost, ot overtime, 1.0 * out / (sched + ot - lst) productivity,
      1.0 * pay / sums.rev laborShare, 1.0 * (sums.rev-exp) / sums.rev margin,
      1.0 * (closing.hc-lead) / lead span, v departures, 1.0 * (op+sums.hc) / (2*n) exposure,
      CASE WHEN n>1 THEN 1.0 * closing.rev / (SELECT SUM(revenue) FROM scoped WHERE month=fst)-1 END growth,
      exsal
    FROM sums CROSS JOIN closing
    """
    return dict(db.execute(sql, scope).fetchone())


def association_reference(db, scope):
    rows = db.execute("""
      SELECT unit, 1.0 * lost / covered a, 1.0 * output / (scheduled + overtime - lost) p,
         1.0 * demand d, covered >= 0.85 * scheduled valid
      FROM monthly WHERE month BETWEEN :from AND :to AND (:unit='Todas' OR unit=:unit)
    """, scope).fetchall()
    usable = [row for row in rows if row["valid"]]
    unit_keys = {r["unit"] for r in usable}
    counts = {"n": len(usable), "excluded": len(rows) - len(usable)}
    if len(usable) < 15 or len(usable) - len(unit_keys) - 2 < 8:
        return dict(counts, raw=None, adjusted=None)
    group_means = {u: {key: statistics.mean(r[key] for r in usable if r["unit"] == u) for key in "apd"}
                   for u in unit_keys}
    centered = {key: [r[key] - group_means[r["unit"]][key] for r in usable] for key in "apd"}
    residuals = {}
    for key in "ap":
        slope = statistics.linear_regression(centered["d"], centered[key], proportional=True).slope
        residuals[key] = [value - slope * d for value, d in zip(centered[key], centered["d"])]
    return dict(counts, raw=statistics.correlation([r["a"] for r in usable], [r["p"] for r in usable]),
                adjusted=statistics.correlation(residuals["a"], residuals["p"]))


def main():
    data = json.loads(PUBLIC.read_text(encoding="utf-8"))
    assert len(data["rows"]) == 120
    assert 800 <= sum(r["headcount"] for r in data["rows"] if r["month"] == data["months"][-1]) <= 940
    for row in data["rows"]:
        assert row["headcount"] == row["opening"] + row["hires"] - row["voluntary"] - row["involuntary"]
        assert 0 <= row["lost"] <= row["covered"] <= row["scheduled"]
        assert row["revenue"] > 0
    with TemporaryDirectory(dir=ROOT) as tmp:
        raw, reproduction = Path(tmp)/"workers.csv", Path(tmp)/"data.json"
        subprocess.run([sys.executable, str(ROOT/"scripts/generate.py"), "--public", str(reproduction),
                        "--raw", str(raw)], check=True)
        assert reproduction.read_bytes() == PUBLIC.read_bytes()
        raw_hash = hashlib.sha256(raw.read_bytes()).hexdigest()
        subprocess.run([sys.executable, str(ROOT/"scripts/generate.py"), "--public", str(reproduction),
                        "--raw", str(raw)], check=True)
        assert hashlib.sha256(raw.read_bytes()).hexdigest() == raw_hash
        summary = audit_worker_rollups(raw, data)
    db = make_reference(data)
    counted = 0
    comparisons = 0
    max_error = 0
    result = subprocess.run(["node", str(ROOT/"tests/export-metrics.mjs")], cwd=ROOT, check=True, capture_output=True)
    for result_row in json.loads(result.stdout):
        scope = result_row["scope"]
        expected = reference(db, scope)
        salary = expected.pop("exsal")
        assert expected.keys() == result_row["metrics"].keys()
        for group, actual in [(expected, result_row["metrics"]), (association_reference(db, scope), result_row["association"])]:
            for key, value in group.items():
                check(value, actual[key], (scope, key))
                comparisons += 1
                if value is not None:
                    max_error = max(max_error, abs(value - actual[key]))
        for reduction, wages, scenario in result_row["simulation"]:
            check(scenario["exits"], expected["departures"], scope)
            check(scenario["avoided"], reduction * expected["departures"], scope)
            check(scenario["remaining"], expected["departures"] * (1-reduction), scope)
            check(scenario["gross"], salary * wages * reduction, scope)
            comparisons += 4
        counted += 1
    print(json.dumps(dict(summary, scopes=counted, comparisons=comparisons, maximum_absolute_error=max_error,
                          absolute_tolerance=ABS, relative_tolerance=REL, synthetic_raw_sha256=raw_hash,
                          public_sha256=hashlib.sha256(PUBLIC.read_bytes()).hexdigest()), indent=2))


if __name__ == "__main__":
    main()
