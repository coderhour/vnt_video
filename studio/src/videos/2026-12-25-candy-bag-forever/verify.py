"""Checks for 2026-12-25-candy-bag-forever: 610 g (C); variant 950 ml."""
import json
from fractions import Fraction as F
from pathlib import Path


def totals(start, leave, laps=400):
    """Simulate the passing; returns the three totals and what is left in the bag."""
    bag, got = start, [0.0, 0.0, 0.0]
    for turn in range(3 * laps):
        scoop = bag * (1 - leave)
        got[turn % 3] += scoop
        bag -= scoop
    return got, bag


def solve(gap_ac, gap_bc):
    q = F(gap_bc, gap_ac - gap_bc)
    a = (gap_ac - gap_bc) / (1 - q)
    return q, (a, a * q, a * q * q)


def near(x, y):
    return abs(x - y) < 1e-6


# bank key
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-040":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((x for x in map(find, o) if x), None)


q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text()))
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [360, 450, 610, 650, 730] and choices[q["correct_index"]] == 610

for (ac, bc), leave, parts, total in [((90, 40), F(4, 5), (250, 200, 160), 610), ((250, 100), F(2, 3), (450, 300, 200), 950)]:
    assert solve(ac, bc) == (leave, parts) and sum(parts) == total
    got, left = totals(float(total), float(leave))
    assert left < 1e-6 and all(near(x, y) for x, y in zip(got, parts))
    # independent, no formula for q: scan every leave-fraction in (0, 1); start is scaled to fit the Ann-Cara gap
    hits = []
    for k in range(1, 3000):
        (a, b, c), _ = totals(1.0, k / 3000, 1500 if k > 2900 else 120)
        if a - c > 1e-9 and abs((b - c) / (a - c) - bc / ac) < 1e-6:
            hits.append((F(k, 3000), ac / (a - c)))
    assert len(hits) == 1 and hits[0][0] == leave and near(hits[0][1], total), hits

# solution 2: (1 - q^2) / (q - q^2) = (1 + q) / q = 9/4; parts 25, 20, 16
r = F(4, 5)
assert (1 - r * r) / (r - r * r) == (1 + r) / r == F(9, 4) and 4 + 4 * r == 9 * r
assert [25 * r**i for i in range(3)] == [25, 20, 16] and 25 - 16 == 9 and 25 + 20 + 16 == 61

# traps
assert 200 + 160 == 360 and 250 + 200 == 450 and 250 + 200 + 200 == 650 and 290 + 240 + 200 == 730
assert 290 - 200 == 90 and 240 - 200 == 40 and F(240, 290) != F(200, 240)

here = Path(__file__).resolve().parent
lines = [l for s in json.loads((here / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and not [l for l in lines if len(l) > 112], [l for l in lines if len(l) > 112]
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("ok", 610, "lines", len(lines), "title", len(meta["title"]))
