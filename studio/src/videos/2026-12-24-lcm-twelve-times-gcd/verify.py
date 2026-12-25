"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from math import gcd, lcm
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def find(x, qid):
    if isinstance(x, dict):
        if x.get("id") == qid and "prompt" in x:
            return x
        x = list(x.values())
    if isinstance(x, list):
        return next((r for v in x if (r := find(v, qid))), None)


def pairs(k, limit):
    return {(a, b) for a in range(1, limit + 1) for b in range(1, limit + 1) if lcm(a, b) == k * gcd(a, b)}


def family(m, n, limit):
    return {(g * m, g * n) for g in range(1, limit + 1) if g * max(m, n) <= limit}


# the question, by brute force
P = pairs(12, 100)
assert len(P) == 66
q = find(json.loads(BANK.read_text()), "c1-180")
assert [c.strip("\\()") for c in q["choices"]] == ["33", "50", "58", "66", "100"]
assert q["correct_index"] == 3

# leftovers: lcm = gcd * m * n with m, n coprime, for ANY pair
for a in range(1, 101):
    for b in range(1, 101):
        g = gcd(a, b)
        assert gcd(a // g, b // g) == 1 and lcm(a, b) == g * (a // g) * (b // g)

# worked examples
assert (gcd(75, 100), lcm(75, 100)) == (25, 300) and 25 * 12 == 300
assert (gcd(1, 12), lcm(1, 12)) == (1, 12)
assert (gcd(2, 6), lcm(2, 6)) == (2, 6) and 6 == 3 * 2
assert [(m, 12 // m) for m in range(1, 4)] == [(1, 12), (2, 6), (3, 4)]

# Solution 1: two families, four rays of dots
F1, F2 = family(1, 12, 100), family(3, 4, 100)
swap = lambda s: {(b, a) for a, b in s}
assert len(F1) == 8 and max(F1) == (8, 96) and 12 * 9 == 108
assert len(F2) == 25 and max(F2) == (75, 100)
assert all(a != b for a, b in P)
assert F1 | F2 | swap(F1) | swap(F2) == P and 2 * (8 + 25) == 66

# Solution 2: the bigger number is a multiple of 12, or of 4
up = {(a, b) for a, b in P if a < b}
assert up == {(b // 12, b) for b in range(12, 101, 12)} | {(b * 3 // 4, b) for b in range(4, 101, 4)}
assert len(range(12, 101, 12)) == 8 and len(range(4, 101, 4)) == 25


def power(n, p):
    e = 0
    while n % p == 0:
        n, e = n // p, e + 1
    return e


for a, b in P:
    gaps = {p: abs(power(a, p) - power(b, p)) for p in (2, 3, 5, 7, 11, 13)}
    assert gaps == {2: 2, 3: 1, 5: 0, 7: 0, 11: 0, 13: 0}

# traps: A one order, B only 3-4, C 1-12 not swapped, E 25 GCDs for both families
assert (8 + 25, 2 * 25, 8 + 2 * 25, 2 * (25 + 25)) == (33, 50, 58, 100)

# variant
V = pairs(18, 90)
G1, G2 = family(1, 18, 90), family(2, 9, 90)
assert len(V) == 30 and (len(G1), len(G2)) == (5, 10) and max(G1) == (5, 90) and max(G2) == (20, 90)
assert V == G1 | G2 | swap(G1) | swap(G2) and gcd(3, 6) == 3

# script shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
n_lines = sum(len(s["lines"]) for s in scenes)
assert n_lines <= 60
print("all checks pass,", n_lines, "lines")
