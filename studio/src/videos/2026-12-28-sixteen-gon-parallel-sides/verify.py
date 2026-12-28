"""Verify 2026-12-28-sixteen-gon-parallel-sides (amc_practice_amc10_geometry_template:c5-122).

Q: of the 1820 choices of 4 corners of a regular 16-gon, how many give a quadrilateral with at least one
pair of parallel sides?  Answer 364 (choice B, index 1).  Variant: regular 9-gon, answer 54.
Run from anywhere: python3 verify.py
"""
import json, re
from itertools import combinations
from math import comb, cos, sin, pi
from pathlib import Path

HERE = Path(__file__).resolve().parent
N = json.loads((HERE / 'narration.json').read_text())
S = {s['id']: s['lines'] for s in N['scenes']}
Q = next(q for q in json.loads(Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json').read_text())['questions'] if q['id'] == 'c5-122')
CH = [int(re.sub(r'\D', '', c)) for c in Q['choices']]

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split()
def say(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ('-' + ONES[n % 10] if n % 10 else '')
    if n < 1000: return ONES[n // 100] + ' hundred' + (' ' + say(n % 100) if n % 100 else '')
    return say(n // 1000) + ' thousand' + (' ' + say(n % 1000) if n % 1000 else '')
def has(scene, line, *nums):
    """Every computed number is really what that line says."""
    for n in nums:
        assert re.search(r'(?<![\w-])' + say(n) + r'(?![\w-])', S[scene][line].lower()), (scene, line, n)

def parallel(n, a, b, c, d):
    P = [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in (a, b, c, d)]
    ux, uy, vx, vy = P[1][0] - P[0][0], P[1][1] - P[0][1], P[3][0] - P[2][0], P[3][1] - P[2][1]
    return abs(ux * vy - uy * vx) < 1e-9

def brute(n):
    """(at least one parallel pair, two parallel pairs) over all 4-subsets; also checks the gap rule."""
    some = both = 0
    for a, b, c, d in combinations(range(n), 4):
        p, q = parallel(n, a, b, c, d), parallel(n, b, c, d, a)
        assert p == (c - b == n - (d - a)) and q == (b - a == d - c)
        some += p or q
        both += p and q
    return some, both

def families(n):
    """Family sizes by direction; the family of each chord is fixed by its mirror line, (i + j) mod n."""
    f = [[c for c in combinations(range(n), 2) if sum(c) % n == s] for s in range(n)]
    for x, y in combinations(combinations(range(n), 2), 2):
        assert parallel(n, *x, *y) == (sum(x) % n == sum(y) % n)
    return [len(x) for x in f]

# ---- main question ----
some, rect = brute(16)
assert (some, rect) == (364, 28) and CH == [336, 364, 392, 420, 448] and Q['correct_index'] == 1 and CH[1] == some
assert comb(16, 4) == 1820 == 5 * 364
has('question', 1, 1820); has('question', 3, *CH[:3]); has('question', 4, *CH[3:])

# solution 1 (mirror through corners k0,k8 = even sum; through side midpoints = odd sum)
fam = families(16)
assert fam == [7, 8] * 8 and 16 * 15 // 2 == sum(fam) == 120 == 8 * 7 + 8 * 8
has('sol1-families', 2, 16, 15, 120); has('sol1-families', 5, 8); has('sol1-count', 0, 14, 7); has('sol1-count', 1, 16, 8); has('sol1-count', 2, 120)
assert comb(8, 2) == 8 * 7 // 2 == 28 and comb(7, 2) == 7 * 6 // 2 == 21
has('sol1-count', 3, 28); has('sol1-count', 4, 21)
assert 8 * 28 == 224 and 8 * 21 == 168 and 224 + 168 == 392 == sum(comb(k, 2) for k in fam)
has('sol1-count', 5, 28, 21, 392)
diam = [c for c in combinations(range(16), 2) if c[1] - c[0] == 8]
assert len(diam) == 8 and comb(8, 2) == rect
has('sol1-rect', 3, 8); has('sol1-rect', 4, 28); has('sol1-rect', 5, 392, 28); has('sol1-rect', 6, 364); has('sol1-rect', 7, 1820)
assert 392 - 28 == 364

# solution 2: gap patterns
pat = [(p, q, r, 16 - p - q - r) for p in range(1, 14) for q in range(1, 14) for r in range(1, 14) if 16 - p - q - r >= 1]
g24 = [g for g in pat if g[1] == g[3]]
assert [sum(g[1] == k for g in g24) for k in range(1, 8)] == [13, 11, 9, 7, 5, 3, 1] and len(g24) == 49
assert 16 - 2 * 1 == 14 and 16 - 2 * 2 == 12
assert sum(g[0] == g[2] for g in pat) == 49 and sum(g[0] == g[2] for g in g24) == 7
assert 49 + 49 - 7 == 91 == sum(g[0] == g[2] or g[1] == g[3] for g in pat) and 16 * 91 == 1456 and 1456 // 4 == 364 and 1456 % 4 == 0
has('sol2', 1, 16); has('sol2', 4, 14, 13); has('sol2', 5, 12, 11, 9, 7, 5, 3, 1); has('sol2', 6, 49); has('sol2', 7, 7, 91); has('sol2', 8, 16, 91); has('sol2', 10, 1456, 364)

# traps
assert 392 - 2 * 28 == 336 == some - rect                       # A: rectangles thrown out completely
assert 16 * 28 == 448 and 448 - 28 == 420                       # E: 8 chords in all 16 families; D: same, minus 28
has('traps', 0, 392); has('traps', 1, 336); has('traps', 2, 448, 16, 8); has('traps', 3, 16, 28, 14, 7); has('traps', 4, 420, 28)

# ---- variant: 9-gon ----
assert brute(9) == (54, 0) and families(9) == [4] * 9 and comb(4, 2) == 6 and 9 * 6 == 54 and 54 not in CH
has('variant-answer', 1, 8, 4); has('variant-answer', 2, 6, 9, 54); has('variant-answer', 4, 54)

# ---- figure examples in brief.md ----
def pairs(a, b, c, d): return parallel(16, a, b, c, d), parallel(16, b, c, d, a)
assert pairs(2, 5, 11, 14) == (False, True)   # T: only k14-k2 || k5-k11
assert pairs(0, 3, 8, 11) == (True, True)     # R: a rectangle, gaps 3,5,3,5 (not a square)
assert pairs(2, 5, 12, 15) == (False, True)   # F8 pair k15-k2 || k5-k12

assert sum(len(v) for v in S.values()) <= 58
print('all checks passed: 364 (B), variant 54')
