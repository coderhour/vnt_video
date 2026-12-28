"""Checks every number in the video: ordered triples a < b < c, a + b + c = N, a | b, b | c."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def brute(n):
    return [(a, b, n - a - b) for a in range(1, n) for b in range(a + 1, n - a)
            if n - a - b > b and b % a == 0 and (n - a - b) % b == 0]


def divs(n):
    return [d for d in range(1, n + 1) if n % d == 0]


def groups(n):  # Solution 1 and the recap rule: a | n, b | n-a, a | b, a < b < (n-a)/2
    return {a: [b for b in divs(n - a) if b % a == 0 and a < b < (n - a) / 2] for a in divs(n) if a < n}


def middles(n, a):  # multiples of a that divide what's left, before crossing out
    return [b for b in divs(n - a) if b % a == 0]


T, G = brute(100), groups(100)
assert sorted((a, b, 100 - a - b) for a, bs in G.items() for b in bs) == T
assert G == {1: [3, 9, 11, 33], 2: [14], 4: [8, 12, 16, 24, 32], 5: [], 10: [30], 20: [], 25: [], 50: []}
assert len(T) == 11 == [9, 10, 11, 13, 16][2]
assert divs(100) == [1, 2, 4, 5, 10, 20, 25, 50, 100]
assert not [t for t in T if t[0] == 3]                                   # hook: 3 has none
assert sorted(map(len, G.values()))[-2:] == [4, 5] and len(G[4]) == 5    # hook: 4 has the most
assert middles(100, 1) == [1, 3, 9, 11, 33, 99]
assert divs(98) == [1, 2, 7, 14, 49, 98] and middles(100, 2) == [2, 14, 98]
assert middles(100, 4) == [4, 8, 12, 16, 24, 32, 48, 96]
assert middles(100, 5) == [5, 95] and middles(100, 10) == [10, 30, 90] and middles(100, 20) == [20, 40, 80]
assert all(100 - a - 2 * a <= 2 * a for a in (25, 50))                   # from 25 up, even b = 2a leaves too little
assert (4, 8, 88) in T and (10, 30, 60) in T and 100 // 3 == 33

# Solution 2: rectangles, rows of m >= 2 blocks, at least 3 rows
starts = [1, 2, 4, 5, 10, 20, 25, 50]
left = [100 // a - 1 for a in starts]
assert left == [99, 49, 24, 19, 9, 4, 3, 1]
R = [[m for m in divs(k) if m >= 2 and k // m >= 3] for k in left]
assert R == [[3, 9, 11, 33], [7], [2, 3, 4, 6, 8], [], [3], [], [], []]
assert [[m * a for m in r] for a, r in zip(starts, R)] == [G[a] for a in starts]
assert divs(24) == [1, 2, 3, 4, 6, 8, 12, 24]

# Traps
E = [(a, b, 100 - a - b) for a in starts for b in divs(100 - a) if a < b < 100 - a - b]
assert len(E) == 16                                                      # E: middle only divides what's left
assert sorted(set(E) - set(T)) == [(2, 7, 91), (4, 6, 90), (5, 19, 76), (10, 15, 75), (10, 18, 72)]
D = [(a, b, 100 - a - b) for a in starts for b in middles(100, a) if a < b <= 100 - a - b]
assert len(D) == 13 and sorted(set(D) - set(T)) == [(4, 48, 48), (20, 40, 40)]  # D: last two may be equal
assert len(T) - 1 == 10                                                  # B: forgets (10, 30, 60)
assert len(G[1]) + len(G[4]) == 9                                        # A: two biggest groups

# Variant: total 63
V = groups(63)
assert V == {1: [2], 3: [6, 12, 15], 7: [14], 9: [18], 21: []} and len(brute(63)) == 6
assert middles(63, 1) == [1, 2, 31, 62] and middles(63, 3) == [3, 6, 12, 15, 30, 60]
assert middles(63, 7) == [7, 14, 28, 56] and middles(63, 9) == [9, 18, 27, 54] and middles(63, 21) == [21, 42]

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 58, len(lines)
assert all(len(l) <= 98 for l in lines), [(len(l), l) for l in lines if len(l) > 98]
print("all checks passed;", len(lines), "lines")
