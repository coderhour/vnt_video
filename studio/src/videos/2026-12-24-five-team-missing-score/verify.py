"""Verify amc_practice_amc8_mock_test_template:c2-710: five-team round robin, 3 / 1 / 0. A 10, B 7, C 5, D 4, E ? Every spoken number too."""
from itertools import combinations, product
CHOICES = [0, 1, 2, 3, 4]; CORRECT_INDEX = 1
G = list(combinations(range(5), 2)); assert len(G) == 10 == 5 * 4 // 2
def seasons():
    for o in product(range(3), repeat=10):
        p = [0]*5; ties = 0
        for (a, b), r in zip(G, o):
            if r == 2: p[a] += 1; p[b] += 1; ties += 1
            else: p[(a, b)[r]] += 3
        yield p, ties
KEEP = {(10,7,5,4): set(), (9,8,7,0): set()}
for p, t in seasons():
    assert sum(p) == 30 - t
    k = tuple(p[:4])
    if k in KEEP: KEEP[k].add((p[4], t))
assert KEEP[(10,7,5,4)] == {(1, 3)} and CHOICES[CORRECT_INDEX] == 1          # one point, three tied games
assert KEEP[(9,8,7,0)] == {(4, 2)}                                           # variant: four points, two tied games
def rec(pts): return [(w, t, 4-w-t) for w in range(5) for t in range(5-w) if 3*w+t == pts]
assert rec(10) == [(3,1,0)] and rec(7) == [(2,1,1)] and rec(5) == [(1,2,1)] and sorted(rec(4)) == [(0,4,0), (1,1,2)]
best = lambda w: 3*w + (4-w)
assert best(2) == 8 < 10 and best(1) == 6 < 7 and 3*3 == 9 > 7 and best(0) == 4 < 5 and 3*2 == 6 > 5
# pool
assert 5*4 == 20 and 10*3 == 30 and 10+7+5+4 == 26 and 30-26 == 4            # at most four ties
TA, TB, TC = (rec(x)[0][1] for x in (10, 7, 5)); assert [TA, TB, TC, 4, 1] == [1, 1, 2, 4, 1]                # spoken order A, B, C, D, E
assert TA+TB+TC+4+1 == 9 and -(-9//2) == 5 > 4                                  # D cannot tie all four
assert TA+TB+TC+1 == 5 and (5+1)//2 == 3 and 30-3 == 27 and 27-26 == 1
# example season
win = {(0,2):0, (0,3):0, (0,4):0, (1,3):1, (1,4):1, (1,2):2, (3,4):3}; tie = {(0,1), (2,3), (2,4)}
assert set(win) | tie == set(G) and len(win) + len(tie) == 10
p = [0]*5
for v in win.values(): p[v] += 3
for a, b in tie: p[a] += 1; p[b] += 1
assert p == [10, 7, 5, 4, 1]
# solution 2
R3 = [rec(x)[0] for x in (10, 7, 5)]; assert [r[0] for r in R3] == [3, 2, 1] and [r[2] for r in R3] == [0, 1, 1]
assert sum(r[0] for r in R3) + 1 == 7 and sum(r[2] for r in R3) + 2 == 4 and sum(r[0] for r in R3) == 6 and sum(r[2] for r in R3) == 2
assert 3+2+1+1 == 7 and 0+1+1+2 == 4 and [(w,t,l) for w in range(5) for t in range(5) for l in range(5) if w+t+l == 4 and l-w == 3] == [(0,1,3)]
assert 3+2+1+0 == 6 and 0+1+1+0 == 2 and [(w,t,l) for w in range(5) for t in range(5) for l in range(5) if w+t+l == 4 and l-w == 4] == [(0,0,4)]
# traps
assert 30-26 == 4 == CHOICES[4] and 30-1-26 == 3 == CHOICES[3] and (1+1+2)//2 == 2 and 30-2-26 == 2 == CHOICES[2] and 30-4-26 == 0 == CHOICES[0]
# variant
assert rec(9) == [(3,0,1)] and rec(8) == [(2,2,0)] and rec(7) == [(2,1,1)] and rec(0) == [(0,0,4)]
assert sum(rec(x)[0][1] for x in (9, 8, 7, 0)) == 3 and (3+1)//2 == 2 and 30-2 == 28 and 9+8+7+0 == 24 and 28-24 == 4 == 3+1
print('OK: answer 1 (choice B), variant 4')
