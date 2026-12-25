"""Checks every number in narration.json / brief.md for 2026-12-25-divisor-chain-1728."""
import json
from itertools import permutations
from math import isqrt
from pathlib import Path

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json")


def triples(n, rule=True):
    ds = [d for d in range(1, n + 1) if n % d == 0]
    return [(a, b, n // (a * b)) for a in ds for b in ds if n % (a * b) == 0
            and (not rule or (b % a == 0 and (n // (a * b)) % b == 0))]


def splits(k, rule=True):
    return [(x, y, k - x - y) for x in range(k + 1) for y in range(k + 1 - x)
            if not rule or x <= y <= k - x - y]


# the question
assert 1728 == 12**3 == 2**6 * 3**3
T = triples(1728)
assert len(T) == 21
if BANK.exists():
    d = json.loads(BANK.read_text())
    q = next(q for q in (d["questions"] if isinstance(d, dict) else d) if q["id"] == "c1-048")
    assert "21" in q["choices"][q["correct_index"]] and q["correct_index"] == 1

# examples: "asked"
assert (2, 12, 72) in T and (12, 12, 12) in T
assert 8 * 12 * 18 == 1728 and 12 % 8 != 0 and (8, 12, 18) not in T

# solution 1: lists in the narrated order, and the 7 x 3 grid in the brief
TWOS = [(0, 0, 6), (0, 1, 5), (0, 2, 4), (0, 3, 3), (1, 1, 4), (1, 2, 3), (2, 2, 2)]
THREES = [(0, 0, 3), (0, 1, 2), (1, 1, 1)]
assert splits(6) == TWOS and splits(3) == THREES
grid = [[tuple(2**x * 3**y for x, y in zip(t, h)) for h in THREES] for t in TWOS]
assert sorted(c for r in grid for c in r) == sorted(T)
assert grid[5][1] == (2, 12, 72)

# solution 2: a^3 m^2 n
rows = {a: [m for m in range(1, isqrt(1728 // a**3) + 1) if 1728 // a**3 % m**2 == 0]
        for a in range(1, 13) if 1728 % a**3 == 0}
assert rows == {1: [1, 2, 3, 4, 6, 8, 12, 24], 2: [1, 2, 3, 6], 3: [1, 2, 4, 8], 4: [1, 3], 6: [1, 2], 12: [1]}
assert [1728 // a**3 for a in rows] == [1728, 216, 64, 27, 8, 1]
assert sorted((a, a * m, 1728 // (a * a * m)) for a, ms in rows.items() for m in ms) == sorted(T)
assert 8 + 4 + 4 + 2 + 2 + 1 == 21

# traps
assert [len(set(permutations(t))) for t in TWOS] == [3, 6, 6, 3, 3, 6, 1]
assert [len(set(permutations(t))) for t in THREES] == [3, 6, 1]
assert len(splits(6, False)) == 28 and len(splits(3, False)) == 10
assert len(triples(1728, False)) == 280 == 28 * 10 and 28 * 3 == 84 and 7 + 3 == 10

# variant: 2000
assert 2000 == 2 * 10**3 == 2**4 * 5**3
assert splits(4) == [(0, 0, 4), (0, 1, 3), (0, 2, 2), (1, 1, 2)]
assert len(triples(2000)) == 12 == 4 * 3

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)

if __name__ == "__main__":
    for t, r in zip(TWOS, grid):
        print(t, r)
    print(len(lines), "lines, all checks pass")
