"""verify.py for 2026-12-28-nine-players-exactly-six (amc_practice_amc10_counting_template:c1-704).
9-player round robin, no draws: most players with EXACTLY 6 wins. Answer 5 (index 2). Variant: 7 players, exactly 5 wins: 3.
Enumerates every valid score sequence (Landau), cross-checked with all tournaments for n <= 6, and builds both schedules."""
import itertools
import json
from fractions import Fraction as F
from math import comb
from pathlib import Path

CHOICES = [3, 4, 5, 6, 7]
CORRECT_INDEX = 2


def all_scores(n):
    pairs = list(itertools.combinations(range(n), 2))
    out = set()
    for bits in range(1 << len(pairs)):
        s = [0] * n
        for i, (a, b) in enumerate(pairs):
            s[a if bits >> i & 1 else b] += 1
        out.add(tuple(sorted(s)))
    return out


def landau(n):
    out = set()

    def rec(seq, total):
        if len(seq) == n:
            if total == comb(n, 2):
                out.add(tuple(seq))
            return
        for v in range(seq[-1] if seq else 0, n):
            if total + v >= comb(len(seq) + 1, 2):
                rec(seq + [v], total + v)
    rec([], 0)
    return out


for n in range(1, 7):
    assert landau(n) == all_scores(n), n


def best(n, w):
    return max(s.count(w) for s in landau(n))


def build(n, k, step):
    """k-ring, each beats the next `step`; ring beats all outside; outside: earlier beats later (3, 2, 1, 0 wins)."""
    win = {}
    for i in range(k):
        for d in range(1, step + 1):
            g = frozenset((i, (i + d) % k))
            assert g not in win
            win[g] = i
        for o in range(k, n):
            win[frozenset((i, o))] = i
    for a, b in itertools.combinations(range(k, n), 2):
        win[frozenset((a, b))] = a
    assert len(win) == comb(n, 2), "every game has exactly one winner"
    return [list(win.values()).count(p) for p in range(n)]


ans, var = best(9, 6), best(7, 5)
assert ans == 5 == CHOICES[CORRECT_INDEX] and var == 3
assert build(9, 5, 2) == [6] * 5 + [3, 2, 1, 0]
assert build(7, 3, 1) == [5] * 3 + [3, 2, 1, 0]

# asked, solution 1
assert 9 - 1 == 8 and 8 - 6 == 2
assert 9 * 8 == 72 and 72 // 2 == 36 == comb(9, 2)
assert 7 * 6 == 42 > 36
assert 6 * 6 == 36 and 9 - 6 == 3 == comb(3, 2) and 36 - 3 == 33 < 36
assert 5 * 6 == 30 and 36 - 30 == 6 == 4 * 3 // 2 == comb(4, 2)
assert 2 + 4 == 6 and 4 - 1 == 3 < 6
# solution 2: games inside against loss spots
assert comb(6, 2) == 6 * 5 // 2 == 15 > 6 * 2 == 12
assert comb(7, 2) == 21 > 7 * 2 == 14
assert comb(5, 2) == 10 == 5 * 2
assert all(comb(k, 2) - 2 * k < comb(k + 1, 2) - 2 * (k + 1) for k in range(5, 9))  # bigger = more crowded
# traps
assert max(k for k in range(1, 10) if 9 - k >= 6) == 3 and 9 - 3 == 6     # A: wins only from outsiders
assert max(k for k in range(10) if F(k) < F(9, 2)) == 4                 # B: fewer than half
assert F(36, 9) == 4 < 6
assert 36 // 6 == 6 and 36 % 6 == 0                                    # D
assert 9 - 2 == 7                                                      # E
assert all(any(s.count(6) == k for s in landau(9)) for k in (3, 4, 5)) and not any(s.count(6) > 5 for s in landau(9))
# variant
assert 7 * 6 // 2 == 21 == comb(7, 2)
assert 5 * 5 == 25 > 21
assert 4 * 5 == 20 and 21 - 20 == 1 < comb(3, 2) == 3
assert 3 * 5 == 15 and 21 - 15 == 6 == comb(4, 2)
assert 1 + 4 == 5

# script shape
scenes = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
lines = [l for s in scenes for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
print("OK: answer", ans, "variant", var, "lines", len(lines))
