"""Every number in narration.json / on screen for ep 9 "Spotting Edges" (math-ai).
Toy picture = ep 1's HEART (8x8 of 0/1). Photo numbers = edges.json from videos/<slug>/edges.py (ep 1's kitten).
Run: python3 studio/src/videos/2026-12-08-ai-edges/verify.py"""
import json, pathlib

HERE = pathlib.Path(__file__).resolve().parent
E = json.loads((HERE / 'edges.json').read_text())
EP1 = json.loads((HERE.parent / '2026-12-07-ai-pixels/grids.json').read_text())

# 1. The toy picture: ep 1's heart, 1 = white, 0 = black (copied from 2026-12-07-ai-pixels/verify.py).
HEART = ["00000000", "01100110", "11111111", "11111111", "01111110", "00111100", "00011000", "00000000"]
X = [[int(ch) for ch in row] for row in HEART]
N = 8


def px(r, c):
    """Outside the picture counts as black (0): the heart sits on black ("zero padding")."""
    return X[r][c] if 0 <= r < N and 0 <= c < N else 0


LR = [[-1, 0, 1], [-1, 0, 1], [-1, 0, 1]]   # the episode's filter: -1 left column, 0 middle, +1 right column
TB = [[-1, -1, -1], [0, 0, 0], [1, 1, 1]]   # the same filter turned on its side: -1 top row, +1 bottom row


def patch(r, c):
    return [[px(r + i - 1, c + j - 1) for j in range(3)] for i in range(3)]


def at(f, r, c):
    p = patch(r, c)
    return sum(f[i][j] * p[i][j] for i in range(3) for j in range(3))


OUT = [[at(LR, r, c) for c in range(N)] for r in range(N)]
OUT_TB = [[at(TB, r, c) for c in range(N)] for r in range(N)]
BOTH = [[abs(OUT[r][c]) + abs(OUT_TB[r][c]) for c in range(N)] for r in range(N)]
print('LR output (what the screen shows in `slide`):')
for row in OUT:
    print('  ' + ' '.join(f'{v:3d}' for v in row))
assert OUT == [
    [1, 1, -1, -1, 1, 1, -1, -1],
    [2, 1, -1, -1, 1, 1, -1, -2],
    [3, 1, -1, -1, 1, 1, -1, -3],
    [3, 1, 0, 0, 0, 0, -1, -3],
    [2, 2, 1, 0, 0, -1, -2, -2],
    [1, 2, 2, 1, -1, -2, -2, -1],
    [0, 1, 2, 1, -1, -2, -1, 0],
    [0, 0, 1, 1, -1, -1, 0, 0]]

# 2. `edge`: one row, right neighbour minus left neighbour. Row 4 = 0 1 1 1 1 1 1 0 (columns 1..6 have both neighbours).
row4 = X[4]
assert row4 == [0, 1, 1, 1, 1, 1, 1, 0]
diffs = [row4[c + 1] - row4[c - 1] for c in range(1, 7)]
print('row 4 right-minus-left, cols 1..6:', diffs)
assert diffs == [1, 0, 0, 0, 0, -1]  # "one minus zero is one" / "one minus one is zero" / "zero minus one is minus one"

# 3. `step1`: the heart's lower left side, output cell (row 5, col 1). Patch rows 4-6, cols 0-2.
assert patch(5, 1) == [[0, 1, 1], [0, 0, 1], [0, 0, 0]]
left = [patch(5, 1)[i][0] for i in range(3)]; right = [patch(5, 1)[i][2] for i in range(3)]
assert left == [0, 0, 0] and [-1 * v for v in left] == [0, 0, 0]  # "minus one times zero is zero, three times"
assert right == [1, 1, 0]                                           # "one, one, zero"
assert at(LR, 5, 1) == 2 == OUT[5][1]                               # "add all nine: two"

# 4. `step2`: the heart's lower right side, output cell (row 5, col 6). Patch rows 4-6, cols 5-7.
assert patch(5, 6) == [[1, 1, 0], [1, 0, 0], [0, 0, 0]]
assert [-1 * patch(5, 6)[i][0] for i in range(3)] == [-1, -1, 0]    # "minus one, minus one, and zero"
assert [patch(5, 6)[i][2] for i in range(3)] == [0, 0, 0]
assert at(LR, 5, 6) == -2 == OUT[5][6]                              # "minus two"

# 5. Try it 1: output cell (row 3, col 1). Patch rows 2-4, cols 0-2 = 111 / 111 / 011. No padding needed.
P1 = patch(3, 1)
assert P1 == [[1, 1, 1], [1, 1, 1], [0, 1, 1]]
prods = [[LR[i][j] * P1[i][j] for j in range(3)] for i in range(3)]
assert prods == [[-1, 0, 1], [-1, 0, 1], [0, 0, 1]]
assert [prods[i][0] for i in range(3)] == [-1, -1, 0] and [prods[i][2] for i in range(3)] == [1, 1, 1]
assert -2 + 3 == 1 == at(LR, 3, 1) == OUT[3][1]                     # "minus two plus three is one"
# slips the answer line names: forgetting the minus signs (-1 read as +1) -> 5; adding the nine pixels without multiplying -> 8
assert sum(P1[i][j] * abs(LR[i][j]) for i in range(3) for j in range(3)) == 5   # "if you got five, you dropped the minus signs"
assert sum(map(sum, P1)) == 8
# "only one row goes from dark to bright here": rows 2,3 are 1 -> 1, row 4 is 0 -> 1
assert [(P1[i][0], P1[i][2]) for i in range(3)] == [(1, 1), (1, 1), (0, 1)]
# Try it 1 must not have the same answer as the worked examples (2, -2).
assert at(LR, 3, 1) not in (2, -2)

# 6. Try it 2: the middle of the heart, (row 3, col 3): every pixel is 1 -> -3 + 3 = 0.
assert patch(3, 3) == [[1] * 3] * 3 and at(LR, 3, 3) == 0
# "flat middle ... zero" and "black corners ... zero"
assert [OUT[3][c] for c in range(2, 6)] == [0, 0, 0, 0] and OUT[4][3] == OUT[4][4] == 0
for r, c in [(6, 0), (7, 0), (7, 1), (6, 7), (7, 6), (7, 7)]:
    assert OUT[r][c] == 0 and all(v == 0 for row in patch(r, c) for v in row)

# 7. `slide`: biggest numbers 3 and -3, where the heart is widest (rows 2-3 fill all 8 columns).
flat = [v for row in OUT for v in row]
assert max(flat) == 3 and min(flat) == -3
assert [(r, c) for r in range(N) for c in range(N) if OUT[r][c] == 3] == [(2, 0), (3, 0)]
assert [(r, c) for r in range(N) for c in range(N) if OUT[r][c] == -3] == [(2, 7), (3, 7)]
assert HEART[2] == HEART[3] == "11111111"
# positives (green) on the left half, negatives (amber) on the right half: "left side green, right side amber"
assert all(OUT[r][c] >= 0 for r in range(N) for c in range(N) if c <= 1)
assert all(OUT[r][c] <= 0 for r in range(N) for c in range(N) if c >= 6)
assert 8 * 8 == 64  # one stop per pixel with the black frame: 64 stops, 64 output numbers

# 8. `turn`: both filters -> every heart pixel on the boundary lights up, the middle stays 0.
print('TB output:')
for row in OUT_TB:
    print('  ' + ' '.join(f'{v:3d}' for v in row))
print('|LR| + |TB| (glow strength):')
for row in BOTH:
    print('  ' + ' '.join(f'{v:3d}' for v in row))
boundary = [(r, c) for r in range(N) for c in range(N) if X[r][c] == 1 and any(px(r + dr, c + dc) == 0 for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
assert all(BOTH[r][c] > 0 for r, c in boundary)
assert [(r, c) for r in range(N) for c in range(N) if BOTH[r][c] == 0 and X[r][c] == 1] == [(3, 2), (3, 3), (3, 4), (3, 5), (4, 3), (4, 4)]

# 9. `realnums`: ep 1's 12x12 kitten grid (same numbers as ep 1's grids.json).
g = E['gray12']
assert g == EP1['12']['gray']
# where the dark background meets the bright fur: output cell (row 4, col 1), patch rows 3-5, cols 0-2
P = [row[0:3] for row in g[3:6]]
assert P == [[16, 87, 149], [18, 105, 163], [18, 111, 174]]
R, L = sum(r[2] for r in P), sum(r[0] for r in P)
assert (R, L) == (486, 52) and 149 + 163 + 174 == 486 and 16 + 18 + 18 == 52
assert sum(LR[i][j] * P[i][j] for i in range(3) for j in range(3)) == R - L == 434
# middle of the fur: output cell (row 4, col 5), patch rows 3-5, cols 4-6
Q = [row[4:7] for row in g[3:6]]
assert Q == [[164, 167, 171], [160, 151, 158], [178, 158, 160]]
R2, L2 = sum(r[2] for r in Q), sum(r[0] for r in Q)
assert (R2, L2) == (489, 502) and 171 + 158 + 160 == 489 and 164 + 160 + 178 == 502
assert sum(LR[i][j] * Q[i][j] for i in range(3) for j in range(3)) == R2 - L2 == -13
assert E['lr12_rows1to10'][3][0] == 434 and E['lr12_rows1to10'][3][4] == -13  # edges.json is 0-based from row/col 1
# a filter value can be as big as 3 x 255 = 765 on 0-255 pixels; 434 is "huge" next to -13
assert 3 * 255 == 765

# 10. `kitten`: the photo shrunk to 256 x 256, each filter stops wherever it fits: 254 x 254 stops.
ph = E['photo']
assert ph['n'] == 256 and ph['stops_per_filter'] == 254 * 254 == 64_516
assert round(64_516, -3) == 65_000                     # "about sixty-five thousand stops"
assert ph['multiplications_both'] == 64_516 * 9 * 2 == 1_161_288 and 1_161_288 > 1_000_000  # "over a million multiplications"

# 11. `real-ai` [ALEX] Krizhevsky et al. 2012: 96 kernels of size 11 x 11 x 3 in the first layer; ~1.2 million training images.
assert 11 * 11 * 3 == 363                              # "three hundred sixty-three numbers in each filter, not nine"
assert 3 * 3 == 9
assert 96 * 363 == 34_848                              # (not said; for the brief: first-layer weights without biases)

# 12. Challenge (also .claude/skills/math-ai/challenges_verify.py via videos/<slug>/challenge_check.py):
# every row of the patch, from left to right, reads 10, 50, 90; filter -1 left column, 0 middle, +1 right column.
CP = [[10, 50, 90]] * 3
ans = sum(LR[i][j] * CP[i][j] for i in range(3) for j in range(3))
assert ans == 240 == 3 * (90 - 10)
slips = {'A swaps the sides': -ans, 'B one row only': 90 - 10, 'D forgets the minus signs': 3 * (10 + 90),
         'E adds the nine pixels': sum(map(sum, CP))}
assert slips == {'A swaps the sides': -240, 'B one row only': 80, 'D forgets the minus signs': 300, 'E adds the nine pixels': 450}
assert ans not in slips.values() and len(set(slips.values())) == 4
CHOICES = [-240, 80, 240, 300, 450]  # A-E, ascending; answer C
assert CHOICES == sorted(CHOICES) and CHOICES.index(ans) == 2 and set(CHOICES) - {ans} == set(slips.values())
# the challenge doesn't reuse a try-it's numbers (0/1 pixels) and stays on the 0-255 scale
assert all(0 <= v <= 255 for row in CP for v in row)
print('all checks pass')
