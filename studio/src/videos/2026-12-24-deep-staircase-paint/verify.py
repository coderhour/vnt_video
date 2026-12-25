"""Verify amc_practice_amc8_counting_template:c1-774 (staircase 4,3,2,1, two deep, bottom painted) and every number spoken.
x = column 0..3 left -> right (tall column on the LEFT), y = slice (0 front, 1 back), z = row from the bottom."""
from collections import Counter
D6 = [(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
CHOICES = [4, 6, 8, 10, 12]; CORRECT_INDEX = 2
def solid(h, w): return {(x,y,z) for x,t in enumerate(h) for y in range(w) for z in range(t)}
def painted(S, c, bottom=True):
    return [d for d in D6 if tuple(a+b for a,b in zip(c,d)) not in S and (bottom or d != (0,0,-1))]
def two(S, bottom=True): return [c for c in S if len(painted(S, c, bottom)) == 2]
NAME = {(1,0):'right', (-1,0):'left', (0,1):'top', (0,-1):'bottom'}
def open_map(h):
    P = {(x,z) for x,t in enumerate(h) for z in range(t)}
    return {(x,z): {n for (a,b),n in NAME.items() if (x+a,z+b) not in P} for x,z in P}
H = (4,3,2,1); S = solid(H, 2)
assert len(S) == 20 and sum(H) == 10
assert len(two(S)) == 8 == CHOICES[CORRECT_INDEX]
O = open_map(H)
assert O == {(0,3):{'left','top','right'}, (0,2):{'left'}, (0,1):{'left'}, (0,0):{'left','bottom'},
             (1,2):{'top','right'}, (1,1):set(), (1,0):{'bottom'},
             (2,1):{'top','right'}, (2,0):{'bottom'}, (3,0):{'top','right','bottom'}}
for x,y,z in S: assert len(painted(S,(x,y,z))) == len(O[(x,z)]) + 1      # exactly one of front / back is painted
ones = {q for q,v in O.items() if len(v) == 1}
assert ones == {(0,1),(0,2),(1,0),(2,0)}                                  # two in the tall column, two in the bottom row
assert [sum(c[1] == y for c in two(S)) for y in (0,1)] == [4, 4]
# solution 2: six faces - two painted = four glued = one twin + three side-view neighbours
NB = {q: 4 - len(v) for q,v in O.items()}
assert 6 - 2 == 4 == 1 + 3 and sum(v == 3 for v in NB.values()) == 4
print('neighbour counts', dict(sorted(NB.items())))
# traps
assert len([c for c in two(S) if c[0] == 0]) == 4 == CHOICES[0]           # tall column only, two per slice
assert {c[0] for c in two(S) if c[2] == 0} == {1, 2}                      # the ones it misses: next two columns
assert len(two(S, bottom=False)) == 6 == CHOICES[1]                       # bottom dry
corner = [(0,0,0),(0,1,0)]
assert all(len(painted(S,c)) == 3 for c in corner)
assert painted(S,(0,0,0)) == [(-1,0,0),(0,-1,0),(0,0,-1)] and painted(S,(0,1,0)) == [(-1,0,0),(0,1,0),(0,0,-1)]
assert len(two(S)) + len(corner) == 10 == CHOICES[3]
assert 3 * 4 == 12 == CHOICES[4]
# variant 5,4,3,2,1 two deep
HV = (5,4,3,2,1); V = solid(HV, 2); OV = open_map(HV)
assert len(two(V)) == 12
onesv = {q for q,v in OV.items() if len(v) == 1}
assert onesv == {(0,1),(0,2),(0,3),(1,0),(2,0),(3,0)}
assert all(OV[(0,z)] == {'left'} for z in (1,2,3)) and all(OV[(x,0)] == {'bottom'} for x in (1,2,3))
inside = {q for q,v in OV.items() if not v}; assert inside == {(1,1),(1,2),(2,1)}
assert all(len(v) >= 2 for q,v in OV.items() if q not in onesv | inside) and len(onesv) == 6 and 2 * 6 == 12
print('OK: answer 8 (C), variant 12')
