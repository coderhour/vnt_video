"""Verify 2026-11-29-fold-and-snip (amc_practice_amc8_geometry_template:c1-964).

Brute force: the 16 x 16 sheet is a grid of K x K cells per unit. Each fold is an exact
reflection on cell indices, so every sheet cell lands on one cell of the folded stack.
A straight cut through the stack = one column / row of folded cells; a sheet cell is cut
when it lands on a cut cell. Pieces = 4-connected groups of uncut sheet cells.
Every interior cut position is tried, so the answer doesn't depend on where the cuts go.
"""
from collections import deque

K = 4                     # cells per unit
N = 16 * K                # sheet side in cells


def fold_maps(side_folds, top_folds):
    """Return (fx, fy, W, H): folded column of sheet column i, folded row of sheet row j.
    Side fold: right edge onto left edge (keep the left half). Top fold: top edge onto
    bottom edge (keep the bottom half). Rows are numbered from the top (screen y)."""
    fx = list(range(N)); W = N
    for _ in range(side_folds):
        fx = [x if x < W // 2 else W - 1 - x for x in fx]
        W //= 2
    fy = list(range(N)); H = N
    for _ in range(top_folds):
        fy = [(H - 1 - y if y < H // 2 else y) - H // 2 for y in fy]
        H //= 2
    return fx, fy, W, H


def pieces(side_folds, top_folds, cx, cy):
    fx, fy, W, H = fold_maps(side_folds, top_folds)
    cut = [[fx[i] == cx or fy[j] == cy for i in range(N)] for j in range(N)]
    seen = [[False] * N for _ in range(N)]
    count = 0
    for j in range(N):
        for i in range(N):
            if cut[j][i] or seen[j][i]:
                continue
            count += 1
            seen[j][i] = True
            q = deque([(j, i)])
            while q:
                b, a = q.popleft()
                for nb, na in ((b + 1, a), (b - 1, a), (b, a + 1), (b, a - 1)):
                    if 0 <= nb < N and 0 <= na < N and not cut[nb][na] and not seen[nb][na]:
                        seen[nb][na] = True
                        q.append((nb, na))
    return count


def all_positions(side_folds, top_folds):
    _, _, W, H = fold_maps(side_folds, top_folds)
    # interior cut cells only (a cut ON a crease would be a degenerate cut)
    return {pieces(side_folds, top_folds, cx, cy) for cx in range(1, W - 1) for cy in range(1, H - 1)}


# --- main question --------------------------------------------------------------
choices = [16, 17, 18, 24, 27]
correct_index = 4
_, _, W, H = fold_maps(3, 1)
assert (W / K, H / K) == (2, 8)                    # strip 2 wide, folded to 8 tall
res = all_positions(3, 1)
assert res == {27}, res
assert choices[correct_index] == 27
print("main answer:", res)

# narration numbers
widths = [16 // 2 ** n for n in range(4)]
assert widths == [16, 8, 4, 2]                     # strip 2 wide, 16 tall
layers = [2 ** n for n in range(1, 5)]
assert layers == [2, 4, 8, 16]                     # "two, four, eight ... sixteen"
down_lines = [2 ** n for n in range(4)]
assert down_lines == [1, 2, 4, 8]                  # one cut -> two -> four -> eight
across_lines = 2
rows, cols = across_lines + 1, down_lines[-1] + 1
assert (rows, cols) == (3, 9) and rows * cols == 27
# solution 2: add cuts one at a time
p = 1
p += 1; assert p == 2                              # first line across
p += 1; assert p == 3                              # second line across
per_down = across_lines + 1                        # crosses 2 lines -> slices 3 rows
assert per_down == 3 and 8 * 3 == 24 and 3 + 24 == 27
# rule line: each edge-to-edge cut adds 1 + (crossing points on it)
assert 1 + (1 + 0) + (1 + 0) + 8 * (1 + 2) == 27
assert 1 + (across_lines + 8) + across_lines * 8 == 27   # 1 + lines + crossings
# choice letters spoken
assert dict(zip("ABCDE", choices)) == {"A": 16, "B": 17, "C": 18, "D": 24, "E": 27}
# traps
assert 2 * 8 == 16                                 # A: lines multiplied
assert 2 * 8 + 1 == 17                             # B: one extra for the total
assert 2 * 9 == 18                                 # C: +1 only on the eight
assert 3 * 8 == 24                                 # D: +1 only on the two
assert sorted({16, 17, 18, 24}) == [c for i, c in enumerate(choices) if i != correct_index]

# figure coordinates (units, x from left, y from top of the sheet)
cut_x, cut_y_from_bottom = 0.7, 3
xs = {cut_x}
for crease in (2, 4, 8):                           # undo folds in reverse: crease 2, then 4, then 8
    xs |= {2 * crease - x for x in xs}
assert sorted(round(x, 1) for x in xs) == [0.7, 3.3, 4.7, 7.3, 8.7, 11.3, 12.7, 15.3]
ys_top = sorted({16 - cut_y_from_bottom, cut_y_from_bottom})
assert ys_top == [3, 13]
# folded stack cell positions matching those coordinates also give 27
assert pieces(3, 1, int(cut_x * K), int((8 - cut_y_from_bottom) * K)) == 27

# --- variant: right onto left twice, top onto bottom three times --------------
_, _, W2, H2 = fold_maps(2, 3)
assert (W2 / K, H2 / K) == (4, 2)
res2 = all_positions(2, 3)
assert res2 == {45}, res2
assert [2, 4, 8][-1] == 8 and [2, 4][-1] == 4      # "two, four, eight lines across" / "two, four lines down"
assert (8 + 1, 4 + 1) == (9, 5) and 9 * 5 == 45
# variant figure coordinates: stack x in [0,4], y in [14,16]; cuts x = 1.3, y = 15.4
vx = {1.3}
for crease in (4, 8):
    vx |= {2 * crease - x for x in vx}
assert sorted(round(x, 1) for x in vx) == [1.3, 6.7, 9.3, 14.7]
vy = {15.4}
for crease in (14, 12, 8):
    vy |= {2 * crease - y for y in vy}
assert sorted(round(y, 1) for y in vy) == [0.6, 3.4, 4.6, 7.4, 8.6, 11.4, 12.6, 15.4]
assert pieces(2, 3, int(1.3 * K), int((15.4 - 14) * K)) == 45
print("variant answer:", res2)
print("all checks passed")
