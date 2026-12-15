"""verify.py for 2026-12-15-grid-lines-by-three (amc_practice_amc10_mock_test_template:c3-024).
Cells a b c / d e f / g h i = indices 0..8. Every number the narration states is checked here."""
from itertools import product

LINES = [(0,1,2),(3,4,5),(6,7,8),(0,3,6),(1,4,7),(2,5,8),(0,4,8),(2,4,6)]
ROWS, COLS = LINES[:3], LINES[3:6]
ok = lambda g: all((g[a]+g[b]+g[c]) % 3 == 0 for a,b,c in LINES)
assert len(LINES) == 8  # "eight lines: three rows, three columns, two diagonals"
assert 4+4+1 == 9       # (asked) example row that works, repeats allowed

# ---- main answer, brute force over 4^9 grids
count = sum(1 for g in product(range(1,5), repeat=9) if ok(g))
choices = [512, 562, 704, 706, 720]
correct_index = 3
assert count == 706 == choices[correct_index], count

# ---- remainders: 3 -> 0, 2 -> 2, 1 and 4 -> 1
ways = {0: [3], 1: [1,4], 2: [2]}
assert all(n % 3 == r for r in ways for n in ways[r])
R = [g for g in product(range(3), repeat=9) if ok(g)]
assert len(R) == 27 == 3*3*3

# free cells: top-left(0), top-middle(1), middle-left(3) decide everything
assert len({(g[0],g[1],g[3]) for g in R}) == 27
# forcing chain as spoken: top row -> c, left column -> g, rising diagonal (g,e,c) -> e,
# middle column -> h, middle row -> f, other diagonal (a,e,i) -> i; bottom row + right column then free
def force(a,b,d):
    c = (-(a+b)) % 3; g = (-(a+d)) % 3; e = (-(c+g)) % 3
    h = (-(b+e)) % 3; f = (-(d+e)) % 3; i = (-(a+e)) % 3
    return (a,b,c,d,e,f,g,h,i)
for a,b,d in product(range(3), repeat=3):
    G = force(a,b,d)
    assert ok(G) and G in R   # bottom row + right column add up on their own, every start
# spoken example: pick 0, 1, 2 -> top row needs 2, left column needs 1, center 0, then 2,1,0
G = force(0,1,2)
assert G == (0,1,2, 2,0,1, 1,2,0), G
assert 0+1+2 == 3 and 0+2+1 == 3 and 2+0+1 == 3          # top row, left col, rising diagonal (2, center 0, 1)
assert (G[1],G[4],G[7]) == (1,0,2) and (G[3],G[4],G[5]) == (2,0,1) and (G[0],G[4],G[8]) == (0,0,0)
assert G[7] == 2 and G[5] == 1 and G[8] == 0                # "force two, one, zero"
assert (G[6],G[7],G[8]) == (1,2,0) and (G[2],G[5],G[8]) == (2,1,0)
assert sum(G[6:9]) == 3 and G[2]+G[5]+G[8] == 3           # "add to three without help"

# sort the 27: 3 constant, 24 with three of each
const = [g for g in R if len(set(g)) == 1]
mixed = [g for g in R if len(set(g)) > 1]
assert len(const) == 3 and len(mixed) == 24
assert all(g.count(0) == g.count(1) == g.count(2) == 3 for g in mixed)
import math
weight = lambda g: math.prod(len(ways[r]) for r in g)
assert weight((1,)*9) == 2**9 == 512
assert weight((0,)*9) == 1 and weight((2,)*9) == 1
assert all(weight(g) == 2**3 == 8 for g in mixed)
assert 24*8 == 192
assert 512 + 1 + 1 + 192 == 706
assert sum(weight(g) for g in R) == 706

# ---- Solution 2: start + right step * col + down step * row (mod 3) gives exactly the 27 grids
step_grids = {tuple((s + rs*c + ds*r) % 3 for r in range(3) for c in range(3))
              for s, rs, ds in product(range(3), repeat=3)}
assert step_grids == set(R)
# line = start, start+step, start+2 steps -> 3 starts + 3 steps; example start 0, right 1, down 2 = Sol1's example
assert tuple((0 + 1*c + 2*r) % 3 for r in range(3) for c in range(3)) == (0,1,2,2,0,1,1,2,0)
for s, rs, ds in product(range(3), repeat=3):
    g = tuple((s + rs*c + ds*r) % 3 for r in range(3) for c in range(3))
    if rs: assert all(sorted(g[3*r:3*r+3]) == [0,1,2] for r in range(3))      # each row has 0,1,2
    elif ds: assert all(sorted(g[c::3]) == [0,1,2] for c in range(3))          # each column has 0,1,2
    else: assert len(set(g)) == 1

# ---- traps
assert sum(1 for g in product([1,4], repeat=9) if ok(g)) == 2**9 == 512           # A: only 1s and 4s
assert 512 + 192 == 704                                                            # C: skip all-2 and all-3
assert 27 // 3 == 9 and 512 + 2 + 6*8 == 562 and 3 + 6 == 9                       # B: diagonal "cuts by three": 9 grids
# B: really dropping the second diagonal (rising one) gives 81 remainder grids, so that rule is NOT independent
L7 = [L for L in LINES if L != (2,4,6)]
assert sum(1 for g in product(range(3), repeat=9) if all(sum(g[x] for x in L) % 3 == 0 for L in L7)) == 27
assert 512 + 26*8 == 720 and 27 - 1 == 26                                          # E: all 26 others get 8
# no two choices coincide with another trap story
assert len(set(choices)) == 5

# ---- variant: cells from {1,...,5}; 2 and 5 both remainder 2
vcount = sum(1 for g in product(range(1,6), repeat=9) if ok(g))
assert vcount == 2561, vcount
vw = {0: 1, 1: 2, 2: 2}
import math
assert math.prod(vw[r] for r in (1,)*9) == 512 and math.prod(vw[r] for r in (2,)*9) == 512
assert math.prod(vw[r] for r in (0,)*9) == 1
assert all(math.prod(vw[r] for r in g) == 8*8 == 64 for g in mixed)
assert 24*64 == 1536 and 512 + 512 + 1 + 1536 == 2561
assert 2561 not in choices
print("all checks pass: answer 706 (choice D), variant 2561")
