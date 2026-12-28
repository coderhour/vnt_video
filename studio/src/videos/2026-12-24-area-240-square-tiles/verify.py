"""Verify 2026-12-24-area-240-square-tiles (amc_practice_amc8_number_theory_template:c1-329): 4 rectangles, choice D."""
import json
from math import gcd
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-329")
CH = [1, 2, 3, 4, 6]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 3
rects = lambda A: [(a, A // a) for a in range(1, A + 1) if A % a == 0 and a * a <= A]
fits = lambda s, r: r[0] % s == 0 and r[1] % s == 0               # side-s squares tile a x b exactly
top = lambda r: max(s for s in range(1, r[0] + 1) if fits(s, r))
good = [r for r in rects(240) if top(r) == 2]
assert good == [(2, 120), (6, 40), (8, 30), (10, 24)] and len(good) == 4 == CH[3]
assert all(top(r) == gcd(*r) for r in rects(240))
# rule "fits iff the side divides both sides", checked by placing tiles greedily corner by corner on small floors
def tiles(s, a, c):
    grid = [[0] * c for _ in range(a)]
    for i in range(a):
        for j in range(c):
            if not grid[i][j]:                                     # the first empty cell must be a tile's top-left corner
                if i + s > a or j + s > c or any(grid[i][k] for k in range(j, j + s)): return False
                for u in range(i, i + s):
                    for v in range(j, j + s): grid[u][v] = 1
    return True
assert all(tiles(s, a, c) == (a % s == 0 and c % s == 0) for s in range(1, 7) for a in range(1, 13) for c in range(1, 13))
# solution 1
even = [r for r in rects(240) if fits(2, r)]
assert even == [(2, 120), (4, 60), (6, 40), (8, 30), (10, 24), (12, 20)]
assert 16 * 16 == 256 > 240 and 240 % 14 and [a for a in range(2, 16, 2) if 240 % a] == [14]
bigger = lambda a: [d for d in range(3, a + 1) if a % d == 0]
assert bigger(2) == [] and bigger(6) == [3, 6] and bigger(8) == [4, 8] and bigger(10) == [5, 10]
assert all(big % d for a, big in good for d in bigger(a)) and fits(4, (4, 60)) and fits(4, (12, 20))
# solution 2
assert 2 * 2 * 60 == 240 and 60 == 2 * 2 * 3 * 5 and 2 * 3 == 6
xy = lambda P: [(x, P // x) for x in range(1, P + 1) if P % x == 0]
o = [p for p in xy(60) if gcd(*p) == 1]
assert len(o) == 8 == 2 ** 3 and all(x != y for x, y in o)
assert sorted(p for p in o if p[0] < p[1]) == [(1, 60), (3, 20), (4, 15), (5, 12)]
assert sorted((2 * x, 2 * y) for x, y in o if x < y) == good
# traps, as spoken
first_fail = next(i for i, r in enumerate(even) if r not in good)
assert first_fail == 1 == CH[0] and even[1] == (4, 60) and even[2] == (6, 40) in good      # A
assert len([(6, 40), (8, 30), (10, 24)]) == 3 > CH[1] and {(6, 40), (8, 30), (10, 24)} <= set(good)   # B
assert len(good) - 1 == 3 == CH[2] and min(good) == (2, 120) and 120 // 2 == 60 and 2 // 2 == 1       # C
assert len(even) == 6 == CH[4] and set(even) - set(good) == {(4, 60), (12, 20)}                       # E
# variant: area 324, largest tile 3
v = [r for r in rects(324) if top(r) == 3]
assert v == [(3, 108), (12, 27)] and len(v) == 2
assert 9 * 36 == 324 and [p for p in xy(36) if p[0] <= p[1]] == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert (gcd(2, 18), gcd(3, 12), gcd(6, 6)) == (2, 3, 6) and [(3 * x, 3 * y) for x, y in ((1, 36), (4, 9))] == v
# off-scale floor in the brief: 4 to 3, clearly squarer than every even-sided floor
assert min(c / a for a, c in even) == 20 / 12 > 1.2 * 4 / 3
print("answer 4 (D); variant 2: all checks pass")
# the drawn floor (Composition.tsx FW x FH tiles): with the 2 cm tile as a ruler neither side nor tile count lands nearest the answer 4, nor on a real floor
FW, FH = 8, 6
near = lambda n: min(CH, key=lambda c: abs(c - n))
assert FW * 3 == FH * 4 and all(near(n) != 4 for n in (FW, FH, 2 * FW, 2 * FH)) and 2 * FW * 2 * FH != 240 and 3 * FW * 3 * FH != 324
print("drawn floor is off-scale: ok")
