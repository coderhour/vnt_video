"""c1-845: three corners (1,2),(5,3),(3,7) of a parallelogram; sum of the x's of the possible 4th corners. Variant: (2,1),(8,3),(5,9), sum of y's."""
from itertools import permutations
CH = [3, 7, 9, 12, 18]; IDX = 2

def spots(tri):
    """brute force: every grid point D that makes a parallelogram with the three corners in some order"""
    out = {}
    for x in range(-40, 41):
        for y in range(-40, 41):
            D = (x, y)
            for a, b, c in permutations(tri):          # a-b-D-c, a across from D
                if (b[0]-a[0], b[1]-a[1]) == (D[0]-c[0], D[1]-c[1]) and D not in tri:
                    out[D] = a
    return out

P, Q, R = (1, 2), (5, 3), (3, 7)
cross = (Q[0]-P[0])*(R[1]-P[1]) - (Q[1]-P[1])*(R[0]-P[0]); assert cross != 0   # not in a line
S = spots([P, Q, R]); by = {a: d for d, a in S.items()}
assert len(S) == 3 and by == {P: (7, 8), Q: (-1, 6), R: (3, -2)}
ans = sum(d[0] for d in S); assert ans == CH[IDX] == 9
# spoken steps
step = lambda a, b: (b[0]-a[0], b[1]-a[1]); go = lambda a, s: (a[0]+s[0], a[1]+s[1])
assert step(P, Q) == (4, 1) and step(P, R) == (2, 5) and step(Q, P) == (-4, -1) and step(R, P) == (-2, -5)
assert go(Q, step(P, R)) == (7, 8) and go(R, step(Q, P)) == (-1, 6) and go(Q, step(R, P)) == (3, -2)
assert 7 - 1 == 6 and 6 + 3 == ans
# solution 2
assert 5 + 3 - 1 == 7 and ans == P[0] + Q[0] + R[0]
# traps
assert by[P][0] == CH[1] and by[R][0] == CH[0]
assert sum(d[1] for d in S) == 8 + 6 - 2 == CH[3]
assert (Q[0]+R[0]) + (P[0]+R[0]) + (P[0]+Q[0]) == CH[4]
# variant
V = [(2, 1), (8, 3), (5, 9)]; W = spots(V)
assert set(W) == {(11, 11), (-1, 7), (5, -5)}
va = sum(d[1] for d in W); assert va == 1 + 3 + 9 == 13 == 11 + 7 - 5
# off-scale sketch: with PQ (4 across) as a ruler, R's x reads wrong and the sum lands nearest another choice
p, q, r = 300, 900, 860
rx = 1 + 4*(r-p)/(q-p); read = 1 + 5 + rx
assert min(CH, key=lambda c: abs(c-read)) != ans
print('answer', ans, 'variant', va)
