"""verify.py for 2026-12-15-card-slides-past-two (amc_practice_amc10_mock_test_template:c1-980)."""
from itertools import permutations
from math import factorial

CHOICES = [360, 720, 1260, 2520, 5040]
CORRECT_INDEX = 3


def move_first(p, i):  # a,b,c -> b,c,a at positions i,i+1,i+2
    p = list(p); p[i:i + 3] = [p[i + 1], p[i + 2], p[i]]; return tuple(p)


def move_last(p, i):  # a,b,c -> c,a,b (variant move)
    p = list(p); p[i:i + 3] = [p[i + 2], p[i], p[i + 1]]; return tuple(p)


def reach(n, mv):
    start = tuple(range(1, n + 1)); seen = {start}; todo = [start]
    while todo:
        p = todo.pop()
        for i in range(n - 2):
            q = mv(p, i)
            if q not in seen:
                seen.add(q); todo.append(q)
    return seen


def inv(p):
    return sum(1 for i in range(len(p)) for j in range(i + 1, len(p)) if p[i] > p[j])


R7 = reach(7, move_first)
ans = len(R7)
assert ans == CHOICES[CORRECT_INDEX] == 2520, ans

# Solution 1: small rows
R3 = reach(3, move_first)
assert R3 == {(1, 2, 3), (2, 3, 1), (3, 1, 2)} and factorial(3) == 6
assert move_first((1, 2, 3), 0) == (2, 3, 1) and move_first((2, 3, 1), 0) == (3, 1, 2) and move_first((3, 1, 2), 0) == (1, 2, 3)
assert len(reach(4, move_first)) == 12 and factorial(4) == 24
assert factorial(7) == 5040 and 5040 // 2 == 2520

# Solution 2: wrong pairs
assert inv(tuple(range(1, 8))) == 0
ex = move_first((1, 2, 3, 4, 5, 6, 7), 2)
assert ex == (1, 2, 4, 5, 3, 6, 7) and inv(ex) == 2  # 3,4,5 -> 4,5,3: pairs (3,4),(3,5) now wrong
for p in permutations(range(1, 8)):
    for i in range(5):
        d = inv(move_first(p, i)) - inv(p)
        assert d in (-2, 0, 2)
        # exactly the pairs (a,b),(a,c) flip
    q = (p[1], p[0]) + p[2:]
    assert abs(inv(q) - inv(p)) == 1  # swapping first two flips exactly one pair
assert all(inv(p) % 2 == 0 for p in R7)
assert sum(1 for p in permutations(range(1, 8)) if inv(p) % 2 == 0) == 2520
assert (2, 1, 3, 4, 5, 6, 7) not in R7  # one neighbor swap: one wrong pair, unreachable

# reachability build: middle card steps one left; last card hops two left with two moves
assert move_first((1, 2, 3), 0) == (2, 3, 1)  # middle card 2 moved from spot 2 to spot 1
assert move_first(move_first((5, 6, 7), 0), 0) == (7, 5, 6)  # last card hops two left


def build(target):
    p = tuple(range(1, 8))
    for k in range(5):  # fill spot k (0-based) with target[k], only touching spots >= k
        while p.index(target[k]) != k:
            pos = p.index(target[k])
            if pos < 6 and pos - 1 >= k:
                p = move_first(p, pos - 1)
            elif pos == 6:
                assert 4 >= k
                p = move_first(move_first(p, 4), 4)
            else:
                raise AssertionError
        assert p[:k + 1] == target[:k + 1]
    return p


prefixes = set()
for t in permutations(range(1, 8)):
    if inv(t) % 2 == 0:
        got = build(t)
        assert got == t, (t, got)  # last two forced by parity
        prefixes.add(t[:5])
assert len(prefixes) == 7 * 6 * 5 * 4 * 3 == 2520

# Traps
assert 5040 / 4 == 1260 and 5040 // 2 // 2 == 1260
assert factorial(6) == 720 and 720 // 2 == 360
assert any(p[0] != 1 for p in R7) and move_first((1, 2, 3, 4, 5, 6, 7), 0)[:3] == (2, 3, 1)
assert len(R7) > 1260 and len(R7) < 5040

# Variant: five cards, move a,b,c -> c,a,b
V = reach(5, move_last)
assert len(V) == 60 == factorial(5) // 2 == 5 * 4 * 3 and factorial(5) == 120
assert move_last((1, 2, 3), 0) == (3, 1, 2)
for p in permutations(range(1, 6)):
    for i in range(3):
        assert inv(move_last(p, i)) - inv(p) in (-2, 0, 2)
        assert move_last(move_last(p, i), i) == move_first(p, i)  # two new moves = one old move
assert 60 not in CHOICES
assert sorted("".join(map(str, p)) for p in reach(4, move_first)) == "1234 1342 1423 2143 2314 2431 3124 3241 3412 4132 4213 4321".split()
assert all(inv(p) % 2 == 0 for p in reach(4, move_first))
print("all checks pass: answer", ans, "variant", len(V))
