"""Checks every number in the video: ordered triples a+b+c=N, a|b, b|c, positive."""
import json
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(n):
    return [(a, b, n - a - b) for a in range(1, n) for b in range(1, n - a)
            if b % a == 0 and (n - a - b) % b == 0]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def groups(n):  # Solution 1: a | n, b | n-a, a | b, b < n-a
    return {a: [b for b in divs(n - a) if b % a == 0 and b < n - a] for a in divs(n) if a < n}


T = brute(100)
G = groups(100)
assert sorted((a, b, 100 - a - b) for a, bs in G.items() for b in bs) == sorted(T)
assert G == {1: [1, 3, 9, 11, 33], 2: [2, 14], 4: [4, 8, 12, 16, 24, 32, 48], 5: [5],
             10: [10, 30], 20: [20, 40], 25: [25], 50: []}
assert len(T) == 20 and [12, 19, 20, 28, 36][2] == 20
assert not [t for t in T if t[0] == 3]                       # hook: start with 3 -> none
c = Counter(t[0] for t in T)
assert c.most_common(1)[0] == (4, 7) and sorted(c.values())[-2] < 7   # hook: 4 is the best start

# Solution 2: rectangles with 100/a - 1 blocks and at least 2 rows
starts = [1, 2, 4, 5, 10, 20, 25, 50]
left = [100 // a - 1 for a in starts]
assert left == [99, 49, 24, 19, 9, 4, 3, 1]
cnt = [len(divs(k)) for k in left]
assert cnt == [6, 3, 8, 2, 3, 3, 2, 1] and sum(cnt) == 28 and sum(cnt) - 8 == 20
assert [k - 1 for k in cnt] == [len(G[a]) for a in starts]
assert divs(24) == [1, 2, 3, 4, 6, 8, 12, 24]

# Examples on screen
for t in [(4, 8, 88), (20, 40, 40), (1, 3, 96), (25, 25, 50)]:
    assert t in T
assert (1, 2, 97) not in T and sum((1, 2, 97)) == 100

# Traps
zero_c = [(a, b) for a in divs(100) if a < 100 for b in divs(100 - a) if b % a == 0]
assert len(zero_c) == 28                                      # D: allows c = 0
assert sum(len(divs(b)) for b in divs(100)) == 36             # E: pairs a | b | 100
assert [len(divs(b)) for b in divs(100)] == [1, 2, 3, 2, 4, 6, 3, 6, 9]
assert sum(len(G[a]) for a in starts if a <= 20) == 19        # B: stops at 20
assert len(G[1]) + len(G[4]) == 12                            # A: two biggest groups

# Variant: total 45
V = groups(45)
assert V == {1: [1, 2, 4, 11, 22], 3: [3, 6, 21], 5: [5, 10, 20], 9: [9, 18], 15: [15]}
assert len(brute(45)) == sum(map(len, V.values())) == 14

n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 104 for l in lines), [l for l in lines if len(l) > 104]
print("all checks passed;", len(lines), "lines")
