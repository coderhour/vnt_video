"""Checks every number in the video: triples a<b<c, a+b+c=N, a|b, b|c, positive."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(n):
    return [(a, b, n - a - b) for a in range(1, n) for b in range(a + 1, n - a)
            if b < n - a - b and b % a == 0 and (n - a - b) % b == 0]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def fits(n, a):  # multiples of a that divide what's left (before the "must grow" check)
    return [b for b in divs(n - a) if b % a == 0]


def groups(n):  # Solution 1
    return {a: [b for b in fits(n, a) if a < b < n - a - b] for a in divs(n) if a < n}


T = brute(100)
G = groups(100)
assert sorted((a, b, 100 - a - b) for a, bs in G.items() for b in bs) == sorted(T)
assert divs(100) == [1, 2, 4, 5, 10, 20, 25, 50, 100]
assert G == {1: [3, 9, 11, 33], 2: [14], 4: [8, 12, 16, 24, 32], 5: [], 10: [30], 20: [], 25: [], 50: []}
assert len(T) == 11 == 4 + 1 + 5 + 1 and [7, 9, 10, 11, 13][3] == 11
assert not [t for t in T if t[0] == 3]                                  # hook: start with 3 -> none
assert max(G, key=lambda a: len(G[a])) == 4 and sorted(map(len, G.values()))[-2:] == [4, 5]  # hook: 4 is best

# The lists the voice reads before crossing out
assert divs(99) == [1, 3, 9, 11, 33, 99]
assert divs(98) == [1, 2, 7, 14, 49, 98] and fits(100, 2) == [2, 14, 98]
assert fits(100, 4) == [4, 8, 12, 16, 24, 32, 48, 96]
assert fits(100, 5) == [5, 95] and fits(100, 10) == [10, 30, 90] and fits(100, 20) == [20, 40, 80]
assert fits(100, 25) == [25, 75] and fits(100, 50) == [50]
assert 100 - 4 - 48 == 48 and 100 - 20 - 40 == 40

# Examples on screen
for t in [(4, 8, 88), (1, 3, 96), (2, 14, 84), (10, 30, 60), (4, 24, 72)]:
    assert t in T
assert (20, 40, 40) not in T and sum((20, 40, 40)) == 100

# Solution 2: rectangles with 100/a - 1 blocks, rows of 2 or more, 3 rows or more
starts = [1, 2, 4, 5, 10, 20, 25, 50]
left = [100 // a - 1 for a in starts]
assert left == [99, 49, 24, 19, 9, 4, 3, 1]
rect = {k: [w for w in divs(k) if w >= 2 and k // w >= 3] for k in left}
assert rect == {99: [3, 9, 11, 33], 49: [7], 24: [2, 3, 4, 6, 8], 19: [], 9: [3], 4: [], 3: [], 1: []}
assert [[a * w for w in rect[100 // a - 1]] for a in starts] == [G[a] for a in starts]

# Traps
loose = [(a, b, 100 - a - b) for a in range(1, 100) for b in range(a + 1, 100 - a)
         if b % a == 0 and (100 - a - b) % b == 0]
assert len(loose) == 13 and sorted(set(loose) - set(T)) == [(4, 48, 48), (20, 40, 40)]  # E: allows b = c
assert len(T) - 1 == 10                                                 # C: misses one, e.g. (10, 30, 60)
assert len(G[1]) + len(G[4]) == 9                                       # B: two biggest groups
assert len(T) - len(G[1]) == 7                                          # A: forgets a = 1

# Variant: total 52 (the parent's variant is 45 with repeats allowed)
V = groups(52)
assert V == {1: [3, 17], 2: [10], 4: [8, 12, 16], 13: [], 26: []}
assert len(brute(52)) == sum(map(len, V.values())) == 6
assert fits(52, 4) == [4, 8, 12, 16, 24, 48] and 52 - 4 - 24 == 24
assert fits(52, 1) == [1, 3, 17, 51] and fits(52, 2) == [2, 10, 50]
assert fits(52, 13) == [13, 39] and fits(52, 26) == [26]

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert all(len(l) <= 98 for l in lines), [l for l in lines if len(l) > 98]
print("all checks passed;", len(lines), "lines")
