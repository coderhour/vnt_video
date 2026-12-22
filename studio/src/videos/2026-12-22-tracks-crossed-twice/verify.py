"""Checks for 2026-12-22-tracks-crossed-twice (amc_practice_amc10_mock_test_template:c2-109).

A right/up path from (0,0) to (n,n). List its points that are NOT on y = x, in order.
A switch = a below point followed by an above point in that list, or the reverse.
Question: n = 7, how many paths have at least two switches?  Answer 1430 (choice A).
Variant:  n = 5.  Answer 72.
"""
from itertools import combinations
from math import comb


def paths(n):
    for ups in combinations(range(2 * n), n):
        x = y = 0
        pts = []
        s = set(ups)
        for i in range(2 * n):
            if i in s:
                y += 1
            else:
                x += 1
            pts.append((x, y))
        yield pts


def switches(pts):
    sides = [1 if y > x else -1 for x, y in pts if x != y]
    return sum(1 for a, b in zip(sides, sides[1:]) if a != b)


def tally(n):
    t = {}
    for p in paths(n):
        k = switches(p)
        t[k] = t.get(k, 0) + 1
    return t


# Catalan numbers by the counting table (Pascal-style, zeros above the line)
def stay_below_table(n):
    T = {}
    for y in range(n + 1):
        for x in range(n + 1):
            if y > x:
                T[(x, y)] = 0
            elif x == 0 and y == 0:
                T[(x, y)] = 1
            else:
                T[(x, y)] = T.get((x - 1, y), 0) + T.get((x, y - 1), 0)
    return T


T = stay_below_table(8)
C = [T[(k, k)] for k in range(9)]
assert C == [1, 1, 2, 5, 14, 42, 132, 429, 1430], C
# table rows as spoken (row y, x from y to 7)
rows = {y: [T[(x, y)] for x in range(y, 8)] for y in range(8)}
assert rows[0] == [1] * 8
assert rows[1] == [1, 2, 3, 4, 5, 6, 7]
assert rows[2] == [2, 5, 9, 14, 20, 27]
assert rows[3] == [5, 14, 28, 48, 75]
assert rows[4] == [14, 42, 90, 165]
assert rows[5] == [42, 132, 297]
assert rows[6] == [132, 429]
assert rows[7] == [429]

# Solution 2: reflection shortcut C_k = C(2k,k) - C(2k,k+1)
for k in range(1, 9):
    assert comb(2 * k, k) - comb(2 * k, k + 1) == C[k]
assert comb(14, 7) == 3432 and comb(14, 8) == 3003 and 3432 - 3003 == 429
assert comb(12, 6) - comb(12, 7) == 924 - 792 == 132

# main question, brute force
t7 = tally(7)
assert sum(t7.values()) == 3432
assert t7[0] == 858 == 2 * 429
assert t7[1] == 1144
one = [C[a] * C[7 - a] for a in range(1, 7)]
assert one == [132, 84, 70, 70, 84, 132] and sum(one) == 572 and 2 * 572 == 1144
ans = sum(v for k, v in t7.items() if k >= 2)
assert ans == 1430 == 3432 - 858 - 1144
assert 858 + 1144 == 2002  # 0 or 1 switch together

# cut point: for a one-switch path, the diagonal point just before the switch, by a
one_by_a = {}
for p in paths(7):
    if switches(p) == 1:
        full = [(0, 0)] + p
        off = [(i, q) for i, q in enumerate(full) if q[0] != q[1]]
        for (i1, q1), (i2, q2) in zip(off, off[1:]):
            if (q1[1] > q1[0]) != (q2[1] > q2[0]):
                # last diagonal point between them
                a = max(full[j][0] for j in range(i1, i2) if full[j][0] == full[j][1])
                one_by_a[a] = one_by_a.get(a, 0) + 1
assert one_by_a == {a: 2 * C[a] * C[7 - a] for a in range(1, 7)}, one_by_a

# choices and traps
choices = [1430, 2002, 2288, 2574, 3003]
assert choices[0] == ans
assert 3432 - 858 - 572 == 2002   # one-switch paths counted for one direction only
assert 3432 - 1144 == 2288        # forgot the no-switch paths
assert 3432 - 858 == 2574         # only no-switch removed = at least one switch
assert t7[0] + 0 == 858 and sum(v for k, v in t7.items() if k >= 1) == 2574
assert 3432 - 429 == 3003         # only one side's no-switch paths removed
assert 3003 == comb(14, 8)

# switches alternate, so example paths in the brief:
def walk(s):
    x = y = 0; out = []
    for c in s:
        x, y = (x + 1, y) if c == "R" else (x, y + 1)
        out.append((x, y))
    return out
# example with 0 switches (stays below), 1 switch, 2 switches, 3 switches
E0 = "RRURURRUUURU" + "RU"   # stays on or below
E1 = "RURRUU" + "UURRUR" + "UR"
E2 = "RRUU" + "UURR" + "RRUU" + "RU"
E3 = "RU" + "UR" + "RRUU" + "UURR" + "RU"   # 4 switches
for s, k in [(E0, 0), (E1, 1), (E2, 2), (E3, 4)]:
    assert len(s) == 14 and s.count("R") == 7, s
    assert switches(walk(s)) == k, (s, switches(walk(s)))
# a bounce (touch and return to the same side) is NOT a switch
assert switches(walk("RU" + "RU" + "RRRRRUUUUU")) == 0

# one-switch example for sol1-one: crosses at (2, 2), second piece touches (5, 5) and (6, 6)
E1b = "RRUU" + "UURURRURUR"
w = walk(E1b)
assert len(E1b) == 14 and E1b.count("R") == 7 and switches(w) == 1
assert all(y <= x for x, y in w[:4]) and all(y >= x for x, y in w[4:])
assert [p for p in w if p[0] == p[1]] == [(2, 2), (5, 5), (6, 6), (7, 7)]
# E2 (two switches): crosses at (2, 2) and (4, 4), bounces at (6, 6)
assert [p for p in walk(E2) if p[0] == p[1]] == [(2, 2), (4, 4), (6, 6), (7, 7)]

# thumb path = mirror of E2: above, below, above (2 switches)
E2m = "UURR" + "RRUU" + "UURR" + "UR"
assert walk(E2m) == [(y, x) for x, y in walk(E2)] and switches(walk(E2m)) == 2
assert walk(E2m)[0][1] > walk(E2m)[0][0]

# reflection example for sol2: bad path first touches y = x + 1 at (1, 2)
B = "RUURRRUURURURU"
wb = [(0, 0)] + walk(B)
assert B.count("R") == 7 and any(y > x for x, y in wb)
k = next(i for i, (x, y) in enumerate(wb) if y == x + 1)
assert wb[k] == (1, 2) and k == 3
pre = [(y - 1, x + 1) for x, y in wb[:k + 1]]
assert pre == [(-1, 1), (-1, 2), (0, 2), (1, 2)]
flipped = "".join("U" if c == "R" else "R" for c in B[:k]) + B[k:]
assert flipped.count("R") == 8 and flipped.count("U") == 6
# bijection check by brute force: bad paths (0,0)->(7,7) <-> all paths (-1,1)->(7,7)
bad = sum(1 for p in paths(7) if any(y > x for x, y in p))
assert bad == comb(14, 6) == 3003

# variant n = 5
t5 = tally(5)
assert comb(10, 5) == 252 and C[5] == 42
assert t5[0] == 84
assert [C[a] * C[5 - a] for a in range(1, 5)] == [14, 10, 10, 14]
assert t5[1] == 2 * 48 == 96
v = sum(val for k, val in t5.items() if k >= 2)
assert v == 72 == 252 - 84 - 96
print("tally n=7:", dict(sorted(t7.items())))
print("tally n=5:", dict(sorted(t5.items())))
print("all checks pass: answer 1430, variant 72")
