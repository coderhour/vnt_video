"""Checks for 2026-12-24-threes-climb-2025
(amc_practice_amc10_mixed_template:c1-291). Run: python3 verify.py"""
import json
from pathlib import Path


def lists(total, step):
    """Brute force: {length n >= 2: [every list of positive integers]}."""
    out = {}
    for first in range(1, total):
        terms, s = [first], first
        while s < total:
            terms.append(terms[-1] + step)
            s += terms[-1]
        if s == total and len(terms) >= 2:
            out.setdefault(len(terms), []).append(terms)
    return out


def factors(m):
    return [k for k in range(1, m + 1) if m % k == 0]


# main question
got = lists(2025, 3)
choices = [10, 11, 12, 13, 29]
assert sorted(got) == [2, 3, 5, 6, 9, 10, 15, 18, 25, 27, 30]
assert all(len(v) == 1 for v in got.values())
assert len(got) == 11 == choices[1]
firsts = {n: v[0][0] for n, v in sorted(got.items())}
assert firsts == {2: 1011, 3: 672, 5: 399, 6: 330, 9: 213, 10: 189, 15: 114, 18: 87, 25: 45, 27: 36, 30: 24}

# hook: the 30-term list
hook = list(range(24, 112, 3))
assert len(hook) == 30 and sum(hook) == 2025 and got[30] == [hook]

# solution 1: pairing, cap, factor list, parity
four = [4, 7, 10, 13]
assert sum(four) == 34 and {a + b for a, b in zip(four, four[::-1])} == {17} and 4 * 17 == 68
assert 4050 == 2 * 3**4 * 5**2
assert 1 + 35 * 3 == 106 and 18 * 107 == 1926 == sum(range(1, 107, 3)) and 1926 + 109 == 2035
cands = [k for k in factors(4050) if 2 <= k <= 36]
assert cands == sorted(got)
odd = [k for k in cands if k % 2]
assert odd == [3, 5, 9, 15, 25, 27] and [2 * k for k in [1] + odd if 2 * k <= 36] == [2, 6, 10, 18, 30]
assert 4050 // 6 == 675 and 675 - 15 == 660 and got[6] == [[330, 333, 336, 339, 342, 345]]
for n in factors(4050):
    assert (4050 // n - 3 * (n - 1)) % 2 == 0          # two firsts: always even
    assert (4050 // n) % 2 == (n % 2 == 0) and (3 * (n - 1)) % 2 == (n % 2 == 0)

# solution 2: middles
assert got[5] == [[399, 402, 405, 408, 411]]
assert 2025 // 27 == 75 and 75 - 13 * 3 == 36
assert [d for d in factors(2025) if d > 27][0] == 45 and 45 - 22 * 3 == -21
assert got[10][0][4:6] == [201, 204] and 201 + 204 == 405 == 2025 // 5
assert got[30][0][14:16] == [66, 69] and 66 + 69 == 135 == 2025 // 15 and 66 - 14 * 3 == 24
assert [d for d in factors(2025) if d > 15][0] == 25 and 39 + 42 == 81 == 2025 // 25 and 39 - 24 * 3 == -33
assert all((2025 // p - 3) % 2 == 0 for p in factors(2025))
assert [2 * p for p in factors(2025) if p <= 15] == [2, 6, 10, 18, 30]

# traps
assert 1011 + 1014 == 2025 and len(got) - 1 == 10
assert len([1] + cands) == 12 and len([1] + cands + [45]) == 13
assert sum(range(-21, -21 + 45 * 3, 3)) == 2025
assert len(factors(4050)) - 1 == 29

# variant: step 2, total 90
v = lists(90, 2)
assert sum(range(1, 18, 2)) == 81 and sum(range(1, 20, 2)) == 100
assert [k for k in factors(180) if 2 <= k <= 9] == [2, 3, 4, 5, 6, 9]
assert 180 // 4 - 3 * 2 == 39                            # odd, so length 4 fails
assert {n: t[0][0] for n, t in sorted(v.items())} == {2: 44, 3: 28, 5: 14, 6: 10, 9: 2} and len(v) == 5

# narration and meta sanity
here = Path(__file__).resolve().parent
lines = [l for s in json.loads((here / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60
meta = json.loads((here.parents[3] / "videos" / here.name / "meta.json").read_text())
assert len(meta["title"]) <= 60, len(meta["title"])
print("all checks pass;", len(lines), "lines; title", len(meta["title"]))
