"""verify.py for amc_practice_amc8_geometry_template:c1-967 (answer 3, index 0; variant 7).
Brute force: rasterise the sheet, fold each point to the strip, keep the points whose folded image is inside the
half circle, then count connected cut regions and split them into holes (no contact with the sheet's border) and notches.
Run: python3 verify.py
"""
from collections import deque


def fold_map(W, n):
    """Return f(x): position in the folded strip of sheet point x (left edge onto right edge, n times)."""
    def f(x):
        lo = 0.0
        for _ in range(n):
            mid = (lo + W) / 2
            if x < mid:
                x = 2 * mid - x
            lo = mid
        return x
    return f


def simulate(W, H, n, r=1.0, step=0.05):
    f = fold_map(W, n)
    cx, cy = W, H / 2  # half circle on the strip's right side (x = W), middle height
    nx, ny = int(round(W / step)), int(round(H / step))
    cut = [[False] * ny for _ in range(nx)]
    for i in range(nx):
        x = (i + 0.5) * step
        fx = f(x)
        for j in range(ny):
            y = (j + 0.5) * step
            if (fx - cx) ** 2 + (y - cy) ** 2 < r * r:
                cut[i][j] = True
    seen = [[False] * ny for _ in range(nx)]
    holes, notches = [], []
    for i in range(nx):
        for j in range(ny):
            if cut[i][j] and not seen[i][j]:
                q = deque([(i, j)]); seen[i][j] = True; cells = []
                border = False
                while q:
                    a, b = q.popleft(); cells.append((a, b))
                    if a in (0, nx - 1) or b in (0, ny - 1):
                        border = True
                    for da, db in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        u, v = a + da, b + db
                        if 0 <= u < nx and 0 <= v < ny and cut[u][v] and not seen[u][v]:
                            seen[u][v] = True; q.append((u, v))
                xc = round(sum((c[0] + 0.5) * step for c in cells) / len(cells))
                (notches if border else holes).append(xc)
    return sorted(holes), sorted(notches)


def creases(W, n):
    """Crease x positions in the sheet and which side of the strip each lands on, plus the fold that made it."""
    f = fold_map(W, n)
    strip_w = W / 2 ** n
    out = []
    for k in range(1, 2 ** n):
        x = k * strip_w
        side = 'right' if abs(f(x) - W) < 1e-9 else 'left'
        # fold number: fold 1 makes x = W/2; fold m makes odd multiples of W / 2^m
        m = next(m for m in range(1, n + 1) if (k * 2 ** m) % (2 ** n) == 0 and (k * 2 ** m // 2 ** n) % 2 == 1)
        out.append((x, side, m))
    return out


# ---- main question: 24 by 10, three folds
W, H, n = 24, 10, 3
choices = [3, 4, 5, 7, 8]; correct_index = 0
assert W / 2 ** n == 3  # strip 3 wide
f = fold_map(W, n)
assert abs(f(0) - 24) < 1e-9 and abs(f(24) - 24) < 1e-9  # both loose edges on the right side (as the prompt says)
holes, notches = simulate(W, H, n)
print('holes at', holes, 'notches at', notches)
assert holes == [6, 12, 18] and notches == [0, 24]
assert len(holes) == choices[correct_index] == 3

cr = creases(W, n)
print('creases', cr)
right = [c for c in cr if c[1] == 'right']; left = [c for c in cr if c[1] == 'left']
assert len(cr) == 7 and len(right) == 3 and len(left) == 4
assert sorted(c[0] for c in right) == [6, 12, 18]
assert all(c[2] == 3 for c in left)                   # the last fold made all four left creases
assert sorted(c[2] for c in right) == [1, 2, 2]       # folds 1 and 2: one plus two
# sol1 widths while unfolding: 3 -> 6 -> 12 -> 24
assert [3 * 2 ** k for k in range(4)] == [3, 6, 12, 24]
# sol1 step check: after opening fold 3 the 6-wide strip [18,24] has half circles at 18 (left edge) and 24 (right edge);
# after opening fold 2 the 12-wide strip [12,24] has a whole circle at 18, half circles at 12 and 24.
assert (42 - 24) == 18 and (36 - 18) == 18 and (36 - 24) == 12 and (24 - 18) == 6 and (24 - 24) == 0
# sol2: layers and ends
layers = 2 ** n
assert layers == 8 and [2 ** k for k in (1, 2, 3)] == [2, 4, 8]
assert layers - 2 == 6 and (layers - 2) // 2 == 3
assert 2 * len(right) + 2 == layers and 2 * len(left) == layers  # ends check on both sides
# traps
assert 3 + 2 == 5          # C: loose edges counted as holes too
assert len(cr) == 7        # D: every crease
assert len(left) == 4      # B: creases on the left side (the last fold's creases)
assert layers == 8         # E: one hole per layer
assert sorted(choices) == choices and set(choices) - {3} == {4, 5, 7, 8}

# ---- variant: 48 by 10, four folds, strip 3 wide, same half circle on the right side
W2, n2 = 48, 4
assert W2 / 2 ** n2 == 3
h2, no2 = simulate(W2, H, n2)
print('variant holes', h2, 'notches', no2)
assert len(h2) == 7 and len(no2) == 2
cr2 = creases(W2, n2)
assert len(cr2) == 15 and sum(c[1] == 'left' for c in cr2) == 8 and sum(c[1] == 'right' for c in cr2) == 7
assert 2 ** n2 == 16 and 16 - 2 == 14 and 14 // 2 == 7
assert 15 - 8 == 7 and 1 + 2 + 4 == 7
assert all(c[2] == 4 for c in cr2 if c[1] == 'left')
print('OK: answer 3 (choice A), variant 7')
