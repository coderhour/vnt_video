"""Checks every number in 2026-12-25-lower-the-higher-graph (question c6-132 + variant)."""
import json
from math import sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent
near = lambda a, b, e=1e-9: isclose(a, b, abs_tol=e)
r21, r13, r17, r33 = sqrt(21), sqrt(13), sqrt(17), sqrt(33)


def scan(a, b, lo=-10, hi=10, n=2_000_000):
    """Smallest max(|t-a|, |t^2-b|) on a fine grid. Outside [-10, 10], |t-a| alone is at least 8."""
    return min((max(abs(t - a), abs(t * t - b)), t) for t in (lo + (hi - lo) * i / n for i in range(n + 1)))


p, q = (lambda t: abs(t - 1)), (lambda t: abs(t * t - 4))
M = lambda t: max(p(t), q(t))
t0, ans = (r21 - 1) / 2, (r21 - 3) / 2

# answer
m, t = scan(1, 4)
assert near(m, ans, 2e-5) and near(t, t0, 2e-5) and m >= ans - 1e-12
assert near(p(t0), ans) and near(q(t0), ans) and near(t0**2 + t0 - 5, 0) and 1 < t0 < 2 and 0.75 < ans < 0.8
choices = {"A": (r13 - 3) / 2, "B": (r17 - 3) / 2, "C": ans, "D": 1, "E": (r13 - 1) / 2}
assert [k for k, v in choices.items() if near(v, m, 1e-4)] == ["C"]
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-132":
                yield o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                yield from find(v)
    assert next(find(json.loads(bank.read_text())))["correct_index"] == 2

# spoken heights; the three regions of sol1-check
assert (p(1), q(1), M(1)) == (0, 3, 3) and (p(2), q(2), M(2)) == (1, 0, 1)
for i in range(1, 5001):
    assert p(t0 + i / 1000) > ans                       # right: purple climbs
    assert q(t0 * (i - 1) / 5000) > ans                 # from 0 to the crossing: green is higher
    assert p(-(i - 1) / 1000) >= 1                      # zero or negative: purple at least 1
    if 1 < 1 + i / 5001 < 2:                            # green falls, purple rises
        assert q(1 + i / 5001) < q(1 + (i - 1) / 5001) and p(1 + i / 5001) > p(1 + (i - 1) / 5001)

# all four crossings, and which graph is on top between them
cross = [(-1 - r21) / 2, (1 - r13) / 2, t0, (1 + r13) / 2]
for c in cross:
    assert near(p(c), q(c))
assert [("p" if p(x) > q(x) else "q") for x in (-3, -2, 0, 2, 3)] == ["q", "p", "q", "p", "q"]

# Solution 2: h works exactly when h >= ans (0 <= h <= 1)
for i in range(10001):
    h = i / 10000
    ok = 1 + h >= sqrt(4 - h)
    assert ok == ((1 + h) ** 2 >= 4 - h) == (h * h + 3 * h - 3 >= 0) == (h >= ans)
assert 3**2 + 4 * 3 == 21 and near((-3 + r21) / 2, ans)

# traps
assert near(p((1 + r13) / 2), choices["E"]) and choices["E"] > 1
assert near((-1 + sqrt(1 + 4 * 3)) / 2 - 1, choices["A"])  # t^2 + t = 4 - 1
assert near((-1 + sqrt(1 + 4 * 4)) / 2 - 1, choices["B"])  # t^2 + t = 4

# variant |t-2|, |t^2-10|
m, t = scan(2, 10)
assert near(m, 1, 2e-5) and near(t, 3, 2e-5) and m >= 1 - 1e-12
assert abs(3 - 2) == abs(9 - 10) == 1 and [x for x in range(-9, 9) if x * x + x == 12] == [-4, 3]
assert 3 < sqrt(10) < 3.2 and max(abs(-4 - 2), abs(16 - 10)) == 6

# script rules
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)

# figure coordinates used in brief.md
full = lambda t, h: (round(600 + 150 * t), round(800 - 110 * h))
zoom = lambda t, h: (round(160 + 550 * (t - 0.8)), round(800 - 200 * h))
var = lambda t, h: (round(160 + 490 * (t - 1.8)), round(800 - 200 * h))
band = lambda t: round(160 + 350 * t)
assert [full(c, p(c)) for c in cross] == [(181, 383), (405, 547), (869, 713), (945, 657)], [full(c, p(c)) for c in cross]
assert [zoom(1, 3), zoom(2, 1), zoom(t0, ans), zoom(cross[3], p(cross[3]))] == [(270, 200), (820, 600), (705, 642), (987, 539)], [zoom(t0, ans), zoom(cross[3], p(cross[3]))]
v2 = (1 + r33) / 2
assert [var(2, 0), var(3, 1), var(sqrt(10), 0), var(v2, v2 - 2)] == [(258, 800), (748, 600), (828, 800), (930, 526)], [var(sqrt(10), 0), var(v2, v2 - 2)]
assert [band(1), band(2), band(t0)] == [510, 860, 787], band(t0)
print("all checks passed: C = (sqrt(21)-3)/2, variant = 1,", len(lines), "lines")
