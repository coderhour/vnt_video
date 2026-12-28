"""Verify amc_practice_amc10_number_theory_template:c2-016.

Largest positive integer that cannot be written as 7a + 10b + 12c (a, b, c >= 0)?
Choices: 18, 23, 25, 29, 53; correct_index 2 -> 25.
"""
import json
from pathlib import Path

LIMIT = 300
CHOICES = [18, 23, 25, 29, 53]


def buildable(coins, limit=LIMIT):
    ok = [True] + [False] * limit
    for n in range(1, limit + 1):
        ok[n] = any(n >= c and ok[n - c] for c in coins)
    return ok


def gaps_of(coins):
    ok = buildable(coins)
    return [n for n in range(1, LIMIT + 1) if not ok[n]]


def firsts(step, others):
    """First total of the other blocks in each column (remainder by step), and all totals in order."""
    p, q = others
    totals = sorted({p * b + q * c for b in range(40) for c in range(40)})
    first = {}
    for t in totals:
        first.setdefault(t % step, t)
    return first, totals


# ---- brute force, two ways ----
ok, gaps = buildable((7, 10, 12)), gaps_of((7, 10, 12))
assert gaps == [1, 2, 3, 4, 5, 6, 8, 9, 11, 13, 15, 16, 18, 23, 25], gaps
S = {7 * a + 10 * b + 12 * c for a in range(50) for b in range(40) for c in range(30)}
assert [n for n in range(1, LIMIT) if n not in S] == gaps
assert CHOICES[2] == max(gaps) == 25

# ---- asked: 7 + 10 = 17, 12 + 12 = 24 work; 11 does not ----
assert 7 + 10 == 17 and ok[17] and 12 + 12 == 24 and ok[24] and not ok[11]

# ---- Solution 1: rows of seven (1..35) ----
first, totals = firsts(7, (10, 12))
assert totals[:8] == [0, 10, 12, 20, 22, 24, 30, 32]
assert 22 == 10 + 12 and 32 == 2 * 10 + 12 and 24 % 7 == 10 % 7 == 3
assert first == {0: 0, 3: 10, 5: 12, 6: 20, 1: 22, 2: 30, 4: 32}
assert all(ok[n] == (n >= first[n % 7]) for n in range(LIMIT + 1))
col = {r: [g for g in gaps if g % 7 == r] for r in range(7)}
assert col == {0: [], 3: [3], 5: [5], 6: [6, 13], 1: [1, 8, 15], 2: [2, 9, 16, 23], 4: [4, 11, 18, 25]}
assert all(col[r][-1] == first[r] - 7 for r in range(1, 7))
assert max(first.values()) == 32 and 32 - 7 == 25

# ---- Solution 2: seven in a row, then test 25 ----
builds = {26: (7, 7, 12), 27: (7, 10, 10), 28: (7,) * 4, 29: (7, 10, 12), 30: (10,) * 3, 31: (7, 12, 12), 32: (10, 10, 12)}
assert list(builds) == list(range(26, 33)) and all(sum(v) == k for k, v in builds.items())
left = {c: [25 - 12 * c - 10 * b for b in range(3) if 25 - 12 * c - 10 * b >= 0] for c in range(3)}
assert left == {0: [25, 15, 5], 1: [13, 3], 2: [1]} and 25 < 3 * 12
assert all(x % 7 for v in left.values() for x in v)

# ---- traps ----
assert gaps[-2] == 23                                        # B: second largest gap
assert 32 - 2 * 7 == 18 and 18 in gaps and 18 + 7 == 25      # A: took away two sevens; right above 25
assert 7 + 10 + 12 == 29 and ok[29]                          # D: one of each block
assert max(gaps_of((7, 10))) == 7 * 10 - 7 - 10 == 53        # E: only sevens and tens
assert 3 * 7 + 2 * 10 + 12 == 53 and ok[53]

# ---- variant: 5a + 8b + 9c -> 12 (table 1..20 in rows of five) ----
fv, tv = firsts(5, (8, 9))
gv = gaps_of((5, 8, 9))
assert tv[:5] == [0, 8, 9, 16, 17]
assert fv == {0: 0, 3: 8, 4: 9, 1: 16, 2: 17}
assert gv == [1, 2, 3, 4, 6, 7, 11, 12] and max(gv) == 17 - 5 == 12
assert 12 not in CHOICES

# ---- script format ----
d = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in d['scenes'] for l in s['lines']]
assert len(lines) <= 58 and max(map(len, lines)) <= 95, (len(lines), [l for l in lines if len(l) > 95])

print(f'all checks pass: answer 25 (C); variant 12; {len(lines)} lines')
