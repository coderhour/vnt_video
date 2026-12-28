"""Checks for 2026-12-28-n-squared-plus-2024n (bank amc_practice_amc10_number_theory_template:c4-093)."""
import json
from itertools import product
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def brute(d):
    """All n >= 1 with n(n+d) square. For even d, m <= n+d/2-1 forces 2n <= (d/2-1)^2, so this range is complete."""
    h = d // 2
    return [n for n in range(1, (h - 1) ** 2 // 2 + 2) if isqrt(n * (n + d)) ** 2 == n * (n + d)]


def divisors(x):
    return sorted({f for i in range(1, isqrt(x) + 1) if x % i == 0 for f in (i, x // i)})


# main, complete search
sols = brute(2024)
assert len(sols) == 13 and sols[0] == 1 and sols[-1] == 255025
assert 1 * 2025 == 45**2 and 2 * 2026 == 2 * 2 + 2024 * 2 == 4052 and 63**2 < 4052 < 64**2
assert 2024 // 2 == 1012 and all(n * (n + 2024) == (n + 1012) ** 2 - 1012**2 for n in range(1, 3000))

# solution 1: halves u * v = 506^2, n = u + v - 1012, m = v - u
assert 1012**2 // 4 == 506**2 == 256036 and 506 == 2 * 11 * 23
D = divisors(506**2)
assert len(D) == 27 == 3**3 and 506 in D and 506 + 506 - 1012 == 0
PAIRS = [(u, 506**2 // u) for u in D if u < 506]
assert PAIRS == [(1, 256036), (2, 128018), (4, 64009), (11, 23276), (22, 11638), (23, 11132), (44, 5819), (46, 5566),
                 (92, 2783), (121, 2116), (242, 1058), (253, 1012), (484, 529)]
ns = [u + v - 1012 for u, v in PAIRS]
assert ns == [255025, 127008, 63001, 22275, 10648, 10143, 4851, 4600, 1863, 1225, 288, 253, 1]
assert ns == sorted(ns, reverse=True) and sorted(ns) == sols and len(set(ns)) == 13
assert all(n * (n + 2024) == (v - u) ** 2 for n, (u, v) in zip(ns, PAIRS))
assert 484 + 529 == 1013 and 529 - 484 == 45
# "p and q are both even": every p, q pair with an even total is even-even
assert all((p % 2, 1012**2 // p % 2) == (0, 0) for p in divisors(1012**2) if (p + 1012**2 // p) % 2 == 0)

# solution 2: deal 2^4 * 11^2 * 23^2, each side gets at least one 2
assert 1012**2 == 2**4 * 11**2 * 23**2
deals = [2**a * 11**b * 23**c for a, b, c in product((1, 2, 3), range(3), range(3))]
assert len(set(deals)) == 27 and sum(p == 1012 for p in deals) == 1
assert sum(p < 1012**2 // p for p in deals) == 13 == 26 // 2
assert sorted((p + 1012**2 // p) // 2 - 1012 for p in deals if p < 1012) == sols

# traps: B keeps n = 0, C both orders, D all factors of 506^2, E all factors of 1012^2
assert len(PAIRS) + 1 == 14 and 2 * len(PAIRS) == 26 and len(D) == 27
assert len(divisors(1012**2)) == 45 == 5 * 3 * 3 and any(d % 2 for d in divisors(1012**2))

# variant: gap 60
assert brute(60) == [4, 20, 48, 196]
assert 30**2 == 900 and 900 // 4 == 225 == 15**2 and 15 == 3 * 5 and divisors(225) == [1, 3, 5, 9, 15, 25, 45, 75, 225]
assert [(u, 225 // u, u + 225 // u - 30) for u in divisors(225) if u <= 15] == [(1, 225, 196), (3, 75, 48), (5, 45, 20), (9, 25, 4), (15, 15, 0)]
assert 4 * 64 == 16**2

# bank + packaging
q = next(q for q in json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json").read_text())["questions"] if q["id"] == "c4-093")
assert [int(c.strip("\\()")) for c in q["choices"]] == [13, 14, 26, 27, 45] and q["correct_index"] == 0
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and meta["title"] == n["title"]
print("ok", len(lines), "lines; answer A = 13; variant 4")
