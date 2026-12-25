"""Checks for 2026-12-25-ten-points-above-the-rest. Run from anywhere."""
import json, random
from fractions import Fraction as F
from itertools import combinations_with_replacement as cwr
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def stars(scores, bonus):
    """Straight from the definition: score > mean of the others + bonus."""
    t, n = sum(scores), len(scores)
    return sum(x > F(t - x, n - 1) + bonus for x in scores)


def helped(scores, bonus):
    t, n = sum(scores), len(scores)
    return sum(x < F(t - x, n - 1) - bonus for x in scores)


def scan(n, top, bonus):
    """Largest k for which some lowest star score m and class total T satisfy the rule.
    k stars score >= m, so T can be anything from k*m up; every T is tried."""
    return max((k for k in range(1, n + 1) for m in range(top + 1)
                if any(n * m > T + (n - 1) * bonus for T in range(k * m, n * top + 1))), default=0)


def gaps_rule(n, top, bonus):
    """Non-stars needed: smallest w with w*top > (n-1)*bonus."""
    w = next(w for w in range(1, 10**4) if w * top > (n - 1) * bonus)
    return max(n - w, 0)


# full brute force from the definition on small classes: all three agree, and "below" mirrors "above"
for n in (3, 4, 5, 6):
    for top in (4, 6, 7):
        for bonus in range(0, 4):
            classes = list(cwr(range(top + 1), n))
            b = max(stars(c, bonus) for c in classes)
            assert b == scan(n, top, bonus) == gaps_rule(n, top, bonus), (n, top, bonus)
            assert b == max(helped(c, bonus) for c in classes)

# the question
assert scan(25, 100, 10) == gaps_rule(25, 100, 10) == 22
assert stars([100] * 22 + [0] * 3, 10) == 22
assert stars([100] * 23 + [0] * 2, 10) == 0
rng = random.Random(1)
for _ in range(20000):
    lo = rng.randint(0, 100)
    c = [rng.choice((0, 100, rng.randint(lo, 100))) for _ in range(25)]
    assert stars(c, 10) <= 22

bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json"))


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c7-007" and "choices" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(22\)"

# numbers in the script
assert (100 - 80) + (100 - 90) + 0 == 30 and F(80 + 90 + 100, 3) == 90        # gaps 20, 10, 0
assert 24 * 10 == 240 and 2 * 100 < 240 < 3 * 100
assert F(2100, 24) == 87.5 and 100 - 87.5 == F(300, 24) == 12.5
for x in range(101):                                                          # solution 2's rewrite
    for T in range(x, x + 2401):
        assert (x > F(T - x, 24) + 10) == (24 * x > T - x + 240) == (25 * x > T + 240)
assert 25 * 100 == 2500 > 2200 + 240 == 2440
assert all((25 - 23) * m <= 240 for m in range(101)) and all(m <= 240 for m in range(101))

# trap stories
assert stars([100] * 24 + [0], 0) == 24 and stars([100] * 24 + [0], 10) == 0  # E: forgot the +10
assert max(k for k in range(1, 26) if stars([100] * k + [50] * (25 - k), 10) == k) == 20   # B: rest get 50
assert 4 * 50 < 240 < 5 * 50
assert 25 - 22 == 3                                                           # A

# variant: 21 students, more than 20 BELOW the mean of the other 20
assert scan(21, 100, 20) == gaps_rule(21, 100, 20) == 16
assert helped([0] * 16 + [100] * 5, 20) == 16
assert helped([0] * 17 + [100] * 4, 20) == 0                                  # exactly 20 below: not enough

# script shape
d = json.load(open(HERE / "narration.json"))
lines = [l for s in d["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(d["captions"]) <= set(lines)
meta = json.load(open(ROOT / "videos" / SLUG / "meta.json"))
assert len(meta["title"]) <= 60 and "\n0:00 The question\n" in meta["description"]
print("all checks pass:", len(lines), "lines; answer 22, variant 16")
