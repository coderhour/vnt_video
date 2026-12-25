"""Checks every number in narration.json / brief.md for c1-629 (three in equal steps, 1..10)."""
import json
import re
from itertools import combinations as C, permutations, product
from pathlib import Path

HERE = Path(__file__).resolve().parent


def trios(s):
    return [t for t in C(sorted(s), 3) if t[1] - t[0] == t[2] - t[1]]


def biggest(n, bad=trios):
    return max(k for k in range(n + 1) for s in C(range(1, n + 1), k) if not bad(s))


# answers
assert biggest(10) == 5 and not trios((1, 2, 4, 5, 10))
assert biggest(8) == 4 and not trios((1, 2, 4, 5))
CHOICES = [4, 5, 6, 7, 8]
assert CHOICES[2] == biggest(10) + 1

# sol1-build / halves: what blocks what
def blocked(base, pool):
    return {x: trios(base + (x,)) for x in pool if trios(base + (x,))}

HIGH = range(6, 11)
assert trios((1, 2, 3)) and not trios((1, 2, 4))
assert blocked((1, 2, 4, 5), HIGH) == {6: [(2, 4, 6), (4, 5, 6)], 7: [(1, 4, 7)], 8: [(2, 5, 8)], 9: [(1, 5, 9)]}
assert [s for s in C(range(1, 6), 4) if not trios(s)] == [(1, 2, 4, 5)] and trios(range(1, 6))
assert [s for s in C(HIGH, 4) if not trios(s)] == [(6, 7, 9, 10)]
assert not any(not trios(s) for s in C(range(1, 11), 6))

# sol1-table
low = list(C(range(1, 6), 3))
assert len(low) == 10 and [t for t in low if trios(t)] == [(1, 2, 3), (1, 3, 5), (2, 3, 4), (3, 4, 5)]
LEFT = {(1, 4, 5): (8, 10), (1, 2, 4): (8, 9, 10), (1, 2, 5): (6, 7, 10),
        (2, 3, 5): (6, 9, 10), (2, 4, 5): (7, 9, 10), (1, 3, 4): (6, 8, 9, 10)}
assert set(LEFT) == {t for t in low if not trios(t)}
for t, left in LEFT.items():
    assert tuple(x for x in HIGH if x not in blocked(t, HIGH)) == left, t
assert (2, 6, 10) in trios((1, 2, 5, 6, 7, 10))
assert (3, 6, 9) in trios((2, 3, 5, 6, 9, 10))
assert (5, 7, 9) in trios((2, 4, 5, 7, 9, 10))
assert (3, 6, 9) in trios((1, 3, 4, 6, 9)) and (4, 6, 8) in trios((1, 3, 4, 6, 8)) and trios((8, 9, 10))

# sol2: gaps
def match(g):
    """touching blocks of gaps with equal totals"""
    n = len(g)
    return any(sum(g[i:j]) == sum(g[j:k]) for i in range(n) for j in range(i + 1, n) for k in range(j + 1, n + 1))

for s in (s for k in range(3, 7) for s in C(range(1, 11), k)):
    assert match([b - a for a, b in zip(s, s[1:])]) == bool(trios(s))
assert trios((1, 3, 4, 7)) == [(1, 4, 7)]

def loose(n, top):  # gap rows with no two equal neighbours
    return [g for g in product(range(1, top + 1), repeat=n) if sum(g) <= top and all(a != b for a, b in zip(g, g[1:]))]

G5 = loose(5, 9)
assert all(match(g) for g in G5) and {g.count(1) for g in G5} == {2, 3}
assert {(g[1], g[3]) for g in G5 if g.count(1) == 3} == {(2, 2), (2, 3), (3, 2), (2, 4), (4, 2), (3, 3)}
two = [g for g in G5 if g.count(1) == 2]
assert {tuple(sorted(g)) for g in two} == {(1, 1, 2, 2, 2), (1, 1, 2, 2, 3)}
assert [g for g in two if 3 not in g] == [(2, 1, 2, 1, 2)]


def three_by_12(g):
    i = g.index(3)
    return sorted(g[max(0, i - 2):i]) == [1, 2] or sorted(g[i + 1:i + 3]) == [1, 2]

T = [g for g in two if 3 in g]
assert len(T) == 12 and all(map(three_by_12, T))
for g in T:
    print("three-row", *g)

# variant
G4 = loose(4, 7)
assert all(match(g) for g in G4) and {g.count(1) for g in G4} == {2}
assert {tuple(sorted(g)) for g in G4} == {(1, 1, 2, 2), (1, 1, 2, 3)}
print("variant rows", G4)

# traps
assert trios((1, 2, 4, 5, 9, 10)) == [(1, 5, 9)]
assert biggest(10, lambda s: [t for t in C(s, 3) if t[2] - t[0] == 2]) == 7

# script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
print(len(lines), "lines; longest", max(map(len, lines)))
assert len(lines) <= 60 and max(map(len, lines)) <= 105
assert [l for l in lines if "Vantee" in l] == ["Hi, I'm Vantee."]
assert not re.search(r"\d|obviously|clearly|simply", " ".join(lines))
print("all ok")
