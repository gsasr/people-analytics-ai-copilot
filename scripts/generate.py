"""Generate Lume Circuitos' monthly aggregates from fictional worker events."""
import argparse
import csv
import json
import math
import random
from collections import Counter
from pathlib import Path

SEED = 20261210
UNITS = ["Montagem", "Logística", "Serviços", "Engenharia", "Corporativo"]
FAMILIES = ["Operações", "Suporte", "Técnica", "Gestão"]
LEVELS = ["Inicial", "Pleno", "Sênior", "Liderança"]
ROOT = Path(__file__).resolve().parents[1]


def generate(public, raw):
    rng = random.Random(SEED)
    next_id = 0

    def hire(unit, month):
        nonlocal next_id
        next_id += 1
        family = rng.choices(FAMILIES, [[64, 12, 20, 4], [68, 18, 9, 5],
                                       [34, 36, 25, 5], [5, 15, 72, 8],
                                       [3, 67, 20, 10]][unit])[0]
        level = "Liderança" if family == "Gestão" else rng.choices(LEVELS[:3], [36, 44, 20])[0]
        salary = round(rng.uniform(.85, 1.15) * [3100, 5200, 8100, 12200][LEVELS.index(level)]
                       * (1 + .06 * unit))
        return dict(id=next_id, hired=month, family=family, level=level,
                    salary=salary, fte=rng.choices([100, 80, 60], [91, 6, 3])[0])

    targets = [269, 178, 166, 142, 95]
    populations = [[hire(u, rng.randrange(-80, 0)) for _ in range(n)] for u, n in enumerate(targets)]
    months = [f"{2024 + m // 12}-{1 + m % 12:02}" for m in range(24)]
    rows, segments, worker_rows = [], [], []
    for m, month in enumerate(months):
        season = math.sin((m % 12 - 2) * math.tau / 12)
        for u, workers in enumerate(populations):
            start = len(workers)
            demand = round(100 + 13 * season + 6 * u + .34 * m + rng.gauss(0, 6), 2)
            disruption = 1 if u == 1 and 15 <= m <= 19 else 0
            new_count = max(1, round((targets[u] - start) * .29 + 3.3 + .075 * m + rng.gauss(0, 2)))
            workers.extend(hire(u, m) for _ in range(new_count))
            filled = [max(6, round(rng.gauss(27 + 4 * u + 7 * disruption, 9))) for _ in range(new_count)]
            row = dict(month=month, unit=UNITS[u], opening=start, hires=new_count,
                       headcount=0, fte=0, voluntary=0, involuntary=0, mobility=0, scheduled=0,
                       covered=0, lost=0, overtime=0, payroll=0, exitSalary=0,
                       vacancyDays=sum(filled), filled=new_count, managers=0, demand=demand,
                       retained=0)
            families, levels = Counter(), Counter()
            survivors = []
            for person in workers:
                incumbent = person["hired"] != m
                voluntary = .009 + .003 * (u in (0, 1, 2)) + .0016 * season + .008 * disruption
                chance = rng.random() if incumbent else 1
                event = "voluntary" if chance < voluntary else "involuntary" if chance < voluntary + .004 else ""
                fraction = person["fte"] / 100 * (.5 if event or not incumbent else 1)
                scheduled = round(168 * fraction)
                missing = rng.random() < (.045 + .19 * (u == 1 and m == 17) + .12 * (u == 2 and m == 9))
                lost = None if missing else min(scheduled, max(0, round(rng.gauss(4.2 + .24 * (demand - 100) + 5 * disruption, 5))))
                overtime = max(0, round(rng.gauss(4 + .35 * (demand - 100) + 8 * disruption, 6)))
                cost = round(person["salary"] * fraction * 1.48 + overtime * person["salary"] / 112)
                moved = incumbent and not event and person["level"] in LEVELS[:2] and rng.random() < .013
                if moved:
                    person["level"] = LEVELS[LEVELS.index(person["level"]) + 1]
                    person["salary"] = round(person["salary"] * 1.15)
                row["mobility"] += int(moved)
                row["scheduled"] += scheduled
                row["covered"] += scheduled if lost is not None else 0
                row["lost"] += lost or 0
                row["overtime"] += overtime
                row["payroll"] += cost
                if event:
                    row[event] += 1
                    row["exitSalary"] += person["salary"] if event == "voluntary" else 0
                else:
                    survivors.append(person)
                    families[person["family"]] += 1
                    levels[person["level"]] += 1
                    row["fte"] += person["fte"]
                    row["retained"] += incumbent
                if raw:
                    worker_rows.append(dict(month=month, unit=UNITS[u], id=person["id"],
                                            hired=person["hired"], hired_this_month=int(not incumbent),
                                            family=person["family"], seniority=person["level"],
                                            salary=person["salary"], fte=person["fte"], event=event,
                                            mobility=int(moved), scheduled=scheduled, lost=lost,
                                            overtime=overtime, payroll=cost))
            populations[u] = survivors
            row["headcount"] = len(survivors)
            row["managers"] = levels["Liderança"]
            labor = row["scheduled"] + row["overtime"] - row["lost"]
            throughput = round(labor * (1.26 - .105 * u) *
                               (1 + (demand - 110) * .003 + rng.gauss(0, .068) - .042 * disruption))
            revenue = round(throughput * (104 + 25 * u) * rng.uniform(.91, 1.1))
            expenses = row["payroll"] + round(revenue * rng.uniform(.36, .53))
            row.update(output=throughput, revenue=revenue, expenses=expenses)
            rows.append(row)
            for dimension, counts in (("Família", families), ("Senioridade", levels)):
                segments.extend(dict(month=month, unit=UNITS[u], dimension=dimension, label=k, count=v)
                                for k, v in sorted(counts.items()) if v >= 15)
    public.parent.mkdir(parents=True, exist_ok=True)
    public.write_text(json.dumps(dict(seed=SEED, months=months, units=UNITS, rows=rows, segments=segments),
                                 ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    if raw:
        raw.parent.mkdir(parents=True, exist_ok=True)
        with raw.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=list(worker_rows[0]), lineterminator="\n")
            writer.writeheader()
            writer.writerows(worker_rows)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--public", type=Path, default=ROOT / "site" / "data.json")
    parser.add_argument("--raw", type=Path)
    args = parser.parse_args()
    generate(args.public, args.raw)
