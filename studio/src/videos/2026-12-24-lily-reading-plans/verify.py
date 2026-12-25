"""Checks every number in narration.json for amc_practice_amc10_algebra_template:c7-017."""
import json
from itertools import combinations
from pathlib import Path

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")


def plans(total, days, strict=False):
    """Brute force: increasing positive whole numbers, last <= 2 * first (< if strict)."""
    return [(a, *r) for a in range(1, total)
            for r in combinations(range(a + 1, min(2 * a - strict, total) + 1), days - 1)
            if a + sum(r) == total]


def starting(ps, a):
    return {p[1:] for p in ps if p[0] == a}


def biggest(a, days):
    return a + sum(range(2 * a - days + 2, 2 * a + 1))


def smallest(a, days):
    return sum(range(a, a + days))


def splits(n, parts, cap):
    """Weakly decreasing splits of n into at most `parts` pieces, each <= cap, padded with 0."""
    if parts == 0:
        return [()] if n == 0 else []
    return [(k, *r) for k in range(min(n, cap), -1, -1) for r in splits(n - k, parts - 1, k)]


ps = plans(60, 5)
assert len(ps) == 14


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c7-017" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


if BANK.exists():
    q = find(json.loads(BANK.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(14\)"

# Solution 1: which first days, then the lists as narrated
assert (biggest(7, 5), biggest(8, 5), smallest(10, 5), smallest(11, 5)) == (57, 66, 60, 65)
assert all(biggest(a, 5) < 60 for a in range(4, 8)) and {p[0] for p in ps} == {8, 9, 10}
assert starting(ps, 10) == {(11, 12, 13, 14)}
nine = {(10, 11, 12, 18), (10, 11, 13, 17), (10, 11, 14, 16), (10, 12, 13, 16), (10, 12, 14, 15), (11, 12, 13, 15)}
eight = {(9, 12, 15, 16), (10, 11, 15, 16), (9, 13, 14, 16), (10, 12, 14, 16), (11, 12, 13, 16),
         (10, 13, 14, 15), (11, 12, 14, 15)}
assert starting(ps, 9) == nine and starting(ps, 8) == eight
assert 11 + 12 + 13 == 36 < 51 - 14 and 11 + 12 + 13 + 14 == 50 < 52

# Solution 2: extras / give-backs match the same lists
assert smallest(9, 5) == 55
s5 = splits(5, 4, 5)
s6 = splits(6, 4, 4)
assert {tuple(b + e for b, e in zip((10, 11, 12, 13), reversed(s))) for s in s5} == nine and len(s5) == 6
assert {tuple(b - e for b, e in zip((13, 14, 15, 16), s)) for s in s6} == eight and len(s6) == 7

# Traps
assert len(plans(60, 5, strict=True)) == 8
assert sum(p[-1] == 2 * p[0] for p in ps) == 6
assert sum((p[0], p[-1]) == (8, 16) for p in ps) == 5 and sum((p[0], p[-1]) == (9, 18) for p in ps) == 1
assert len(nine) == 6 and 14 - sum((p[0], p[-1]) == (8, 15) for p in ps) == 12

# Variant: 36 pages, 4 days
v = plans(36, 4)
assert (biggest(5, 4), smallest(8, 4)) == (32, 38) and len(v) == 5 and {p[0] for p in v} == {6, 7}
assert starting(v, 6) == {(7, 11, 12), (8, 10, 12), (9, 10, 11)}
assert starting(v, 7) == {(8, 9, 12), (8, 10, 11)}

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = sum(len(s["lines"]) for s in n["scenes"])
assert lines <= 60
print("splits of 5:", s5)
print("splits of 6:", s6)
print("all checks pass;", lines, "lines")
