"""Verify every number in 2026-12-25-different-odds-make-forty (amc_practice_amc10_counting_template:c2-069)."""
import json
from itertools import combinations, product
from pathlib import Path


def sums(n):
    """All sets of different odd positive integers adding to n, by brute force: {size: [sorted tuples]}."""
    d, k = {}, 1
    while k * k <= n:
        d[k] = [c for c in combinations(range(1, n + 1, 2), k) if sum(c) == n] if k < 5 else [
            c for c in combinations(range(1, n - (k - 1) ** 2 + 1, 2), k) if sum(c) == n]
        k += 1
    return d


choices = [27, 36, 44, 46, 56]
S = sums(40)
size = {k: len(v) for k, v in S.items()}
assert size == {1: 0, 2: 10, 3: 0, 4: 34, 5: 0, 6: 2}
assert sum(size.values()) == 46 == choices[3]
# independent count: subset-sum DP over the odd numbers
ways = [1] + [0] * 40
for o in range(1, 41, 2):
    for t in range(40, o - 1, -1):
        ways[t] += ways[t - o]
assert ways[40] == 46 and ways[24] == 11
assert sum(range(1, 16, 2)) == 64 and sum(range(1, 12, 2)) == 36 and 1 + 3 + 5 + 7 == 16
assert (1, 3, 5, 31) in S[4] and 5 + 5 + 7 + 23 == 40 and (S[2][0], S[2][1], S[2][-1]) == ((1, 39), (3, 37), (19, 21))


def table(four):
    d = {}
    for a, b, c, _ in four:
        d.setdefault((a, b), []).append(c)
    return d


# Solution 1: rows (two smallest) -> third numbers
T = table(S[4])
assert T == {(1, 3): [5, 7, 9, 11, 13, 15, 17], (1, 5): [7, 9, 11, 13, 15], (1, 7): [9, 11, 13, 15], (1, 9): [11, 13], (1, 11): [13],
             (3, 5): [7, 9, 11, 13, 15], (3, 7): [9, 11, 13], (3, 9): [11, 13], (5, 7): [9, 11, 13], (5, 9): [11], (7, 9): [11]}
by_small = [sum(len(v) for (a, _), v in T.items() if a == s) for s in (1, 3, 5, 7)]
assert by_small == [19, 10, 4, 1] and 9 + 11 + 13 + 15 == 48
assert S[6] == [(1, 3, 5, 7, 9, 15), (1, 3, 5, 7, 11, 13)]
# every way to raise 1,3,5,7,9,11 by evens totalling 4 repeats a number or gives one of those two
for r in product((0, 2, 4), repeat=6):
    if sum(r) == 4:
        s = [x + y for x, y in zip((1, 3, 5, 7, 9, 11), r)]
        assert len(set(s)) < 6 or tuple(sorted(s)) in S[6]


# Solution 2: a push of size j raises the top j numbers by 2 and uses j steps
def pushes(k, steps):
    out = {}
    for p in product(*(range(steps // j + 1) for j in range(1, k + 1))):
        if sum(j * m for j, m in enumerate(p, 1)) == steps:
            nums = tuple(2 * i + 1 + 2 * sum(p[j - 1] for j in range(k - i, k + 1)) for i in range(k))
            assert nums not in out  # no sum is reached twice
            out[nums] = p
    return out


P = pushes(4, 12)
assert (40 - 16) // 2 == 12 and sorted(P) == sorted(S[4])
assert P[1, 7, 11, 21] == (4, 1, 2, 0) and 4 * 1 + 1 * 2 + 2 * 3 == 12
assert sorted(pushes(2, (40 - 4) // 2)) == sorted(S[2]) and sorted(pushes(6, (40 - 36) // 2)) == sorted(S[6])
grid = [[sum(p[3] == f and p[2] == t for p in P.values()) for t in range((12 - 4 * f) // 3 + 1)] for f in range(4)]
assert grid == [[7, 5, 4, 2, 1], [5, 3, 2], [3, 1], [1]]

# Traps
assert (46 - 2, 46 - 10, 46 + 10, 46 - 19) == (44, 36, 56, 27) and sum(1 in s for s in S[4]) == 19

# Variant: 24
V = sums(24)
assert {k: len(v) for k, v in V.items() if v} == {2: 6, 4: 5} and V[2][-1] == (11, 13)
assert table(V[4]) == {(1, 3): [5, 7, 9], (1, 5): [7], (3, 5): [7]} and 5 + 7 + 9 + 11 == 32

n = json.loads(Path(__file__).with_name("narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 60 and all(k in lines for k in n.get("captions", {}))
print("ok: 46 = choice D, variant 11,", len(lines), "lines")
