"""Verify amc_practice_amc10_counting_template:c1-410 (orderings of 1..6 with no k followed right away by k+1)."""
import json
from itertools import combinations, permutations
from math import comb, factorial
from pathlib import Path


def links(p, step=1):
    return [(a, b) for a, b in zip(p, p[1:]) if b == a + step]


def good(n, step=1):
    return sum(not links(p, step) for p in permutations(range(1, n + 1)))


ALL = list(permutations(range(1, 7)))


def forced(S):
    """Orderings in which every link of S appears (extra links allowed)."""
    return sum(set(S) <= set(links(p, S[0][1] - S[0][0])) for p in ALL) if S else len(ALL)


# --- answer
G = {n: good(n) for n in range(1, 8)}
choices = [120, 300, 309, 310, 360]
assert G[6] == 309 == choices[2]  # Choice C

# --- solution 1: every set of j links glues into 6 - j tiles
LINKS = [(k, k + 1) for k in range(1, 6)]
assert len(LINKS) == 5 and not links((4, 3))
sums = []
for j in range(6):
    sets = list(combinations(LINKS, j))
    assert all(forced(S) == factorial(6 - j) for S in sets)
    sums.append((len(sets), 6 - j, factorial(6 - j), len(sets) * factorial(6 - j)))
assert sums == [(1, 6, 720, 720), (5, 5, 120, 600), (10, 4, 24, 240), (10, 3, 6, 60), (5, 2, 2, 10), (1, 1, 1, 1)]
assert 720 - 600 + 240 - 60 + 10 - 1 == 309
# a row with two links is subtracted twice; one with three: subtracted 3 times, added back 3 times, net effect zero
assert links((6, 2, 1, 3, 4, 5)) == [(3, 4), (4, 5)]
assert links((1, 2, 3, 5, 6, 4)) == [(1, 2), (2, 3), (5, 6)] and comb(3, 1) == 3 == comb(3, 2)

# --- solution 2: erase the six; G(n) = (n-1) G(n-1) + (n-2) G(n-2)
assert (G[2], G[3], G[4], G[5]) == (1, 3, 11, 53)
assert 3 * 3 + 2 * 1 == 11 and 4 * 11 + 3 * 3 == 53
assert 5 * 53 == 265 and 4 * 11 == 44 and 265 + 44 == 309
assert all(G[n] == (n - 1) * G[n - 1] + (n - 2) * G[n - 2] for n in range(3, 8))
case = [0, 0]
for p in ALL:
    if not links(p):
        q = tuple(x for x in p if x != 6)
        case[len(links(q))] += 1  # IndexError if erasing the 6 ever makes two links
        if links(q):
            i = p.index(6)
            assert (p[i - 1], p[i + 1]) == links(q)[0]
assert case == [265, 44]
for q in permutations(range(1, 6)):
    if not links(q):
        ok = [i for i in range(6) if not links(q[:i] + (6,) + q[i:])]
        assert len(ok) == 5 and q.index(5) + 1 not in ok
assert not links((3, 6, 4, 1, 5, 2)) and links((3, 4, 1, 5, 2)) == [(3, 4)] and not links((2, 5, 1, 4, 3))

# --- traps: the running totals, in order
assert 720 - 600 == 120 == choices[0]
assert 120 + 240 == 360 == choices[4]
assert 360 - 60 == 300 == choices[1]
assert 300 + 10 == 310 == choices[3]
assert 310 - 1 == 309
assert [p for p in ALL if len(links(p)) == 5] == [(1, 2, 3, 4, 5, 6)]

# --- variant: no k followed right away by k+3
V = [(1, 4), (2, 5), (3, 6)]
for j, (sets, orders) in enumerate([(1, 720), (3, 120), (3, 24), (1, 6)]):
    S = list(combinations(V, j))
    assert len(S) == sets and all(forced(s) == orders for s in S)
assert 3 * 120 == 360 and 3 * 24 == 72 and 720 - 360 + 72 - 6 == 426 == good(6, 3)
assert good(6, 3) not in choices and good(6, 3) != good(6, 2) == 362  # 362 = the parent's variant

# --- opening row in brief.md
assert not links((2, 5, 1, 4, 6, 3))

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
print("all checks pass: 309 (Choice C), variant 426,", len(lines), "lines")
