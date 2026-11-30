"""Verify amc_practice_amc8_mixed_template:c1-869 (garden + 2 m path, path area = garden area).
Every number the narration states is checked here. Run: python3 verify.py"""

CHOICES = [64, 96, 120, 180, 192]
CORRECT_INDEX = 1


def path_area(L, W, p):
    return (L + 2 * p) * (W + 2 * p) - L * W


def gardens(p, limit=2000):
    """All gardens L >= W (whole numbers) with path area == garden area, brute force."""
    return sorted({(L, W) for W in range(1, limit) for L in range(W, limit)
                   if path_area(L, W, p) == L * W}, key=lambda g: g[1])


# --- main question, brute force -------------------------------------------------
G = gardens(2)
assert [(W, L) for L, W in G] == [(5, 36), (6, 20), (8, 12)], G
areas = [L * W for L, W in G]
assert areas == [180, 120, 96]
ans = min(areas)
assert ans == 96 == CHOICES[CORRECT_INDEX]
# brute force with no L >= W restriction too
assert min(L * W for L in range(1, 500) for W in range(1, 500) if path_area(L, W, 2) == L * W) == 96

# sol1-path: strips and corners: 2*(L*2) + 2*(W*2) + 4*(2*2) = 4L + 4W + 16
for L in range(1, 60):
    for W in range(1, 60):
        assert path_area(L, W, 2) == 2 * (2 * L) + 2 * (2 * W) + 4 * 4 == 4 * L + 4 * W + 16

# sol1-table: width W -> W*L = 4L + (4W + 16)
assert all(4 * L >= W * L for W in range(1, 5) for L in range(1, 100))   # W <= 4: two long strips (4L) alone >= garden
assert 4 * 5 + 16 == 36 and 5 - 4 == 1                                   # "five L equals four L, plus thirty-six" -> L = 36
assert 4 * 6 + 16 == 40 and 6 - 4 == 2 and 40 // 2 == 20                  # "six L = four L + forty. Two L is forty" -> 20
assert 4 * 7 + 16 == 44 and 7 - 4 == 3 and 44 % 3 != 0                    # "three L equals forty-four", no whole length
assert 4 * 8 + 16 == 48 and 8 - 4 == 4 and 48 // 4 == 12                  # "four L equals forty-eight" -> 12
for W in (9, 10, 11):                                                      # "nine, ten, eleven: no whole length"
    assert (4 * W + 16) % (W - 4) != 0
# "From twelve on, we only get those gardens turned sideways"
later = [(W, (4 * W + 16) // (W - 4)) for W in range(12, 5000) if (4 * W + 16) % (W - 4) == 0]
assert later == [(12, 8), (20, 6), (36, 5)], later
assert 5 * 36 == 180 and 6 * 20 == 120 and 8 * 12 == 96

# sol2: band 4 m wide along one length and one width (inside the garden)
for L in range(5, 60):
    for W in range(5, 60):
        band = 4 * L + 4 * W - 16                       # its 4-by-4 corner counted twice
        assert band == L * W - (L - 4) * (W - 4)
        if path_area(L, W, 2) == L * W:                 # garden = path = band + 32
            assert L * W - band == 32 == (L - 4) * (W - 4)
assert (4 * 5 + 16) - (4 * 5 - 16) == 32                # path - band = 16 + 16
pairs = [(a, 32 // a) for a in range(1, 33) if 32 % a == 0 and a <= 32 // a]
assert pairs == [(1, 32), (2, 16), (4, 8)]
assert [(a + 4, b + 4) for a, b in pairs] == [(5, 36), (6, 20), (8, 12)]
# negative factor pairs impossible: both of L-4, W-4 in {-3..-1} -> product <= 9 < 32
assert max(a * b for a in range(-3, 0) for b in range(-3, 0)) == 9

# --- traps ---------------------------------------------------------------------
# 64: forget the four corner squares -> path = 4L + 4W; 8x8 fits and is the smallest such garden
no_corner = [(L, W) for W in range(1, 300) for L in range(W, 300) if 4 * L + 4 * W == L * W]
assert min(L * W for L, W in no_corner) == 64 and (8, 8) in no_corner
assert 4 * 8 + 4 * 8 == 64 == 8 * 8
assert 4 * 2 * 2 == 16                                   # "sixteen square meters" of corners
# 120: stop at six by twenty (never try width eight)
assert 6 * 20 == 120
# 180: first garden found, five by thirty-six
assert 5 * 36 == 180
# 192: outside 12 by 16; minus garden 96 -> path 96
assert (8 + 4) * (12 + 4) == 12 * 16 == 192 and 192 - 96 == 96

# --- variant: 1 m path ------------------------------------------------------------
V = gardens(1)
assert V == [(10, 3), (6, 4)], V
assert min(L * W for L, W in V) == 24
for L in range(1, 60):
    for W in range(1, 60):
        assert path_area(L, W, 1) == 2 * L + 2 * W + 4
        band = 2 * L + 2 * W - 4
        if path_area(L, W, 1) == L * W:
            assert L * W - band == 8 == (L - 2) * (W - 2)
assert [(a + 2, 8 // a + 2) for a in (1, 2)] == [(3, 10), (4, 6)]
assert 3 * 10 == 30 and 4 * 6 == 24 and 6 * 8 - 24 == 24

# --- off-scale figures (brief.md coordinates) ----------------------------------------
# main: garden 720 x 300 px, path drawn 70 px thick = "2 m" -> a ruler-reader's area
px_per_m = 70 / 2
implied = (720 / px_per_m) * (300 / px_per_m)
nearest = min(CHOICES, key=lambda c: abs(c - implied))
assert nearest != ans, (implied, nearest)
assert abs(path_area(720 / px_per_m, 300 / px_per_m, 2) - implied) > 40      # doesn't look "equal"
# also the drawn proportions aren't 8:12 (2:3) -> 720:300 = 2.4
assert abs(720 / 300 - 12 / 8) > 0.5
# variant: garden 600 x 260 px, path 44 px = "1 m"
vi = (600 / 44) * (260 / 44)
assert min([24, 30], key=lambda c: abs(c - vi)) != 24 or abs(vi - 24) > 40, vi

print("OK: answer", ans, "(choice B); gardens", G, "; variant", min(L * W for L, W in V),
      "; main figure implies", round(implied), "-> nearest", nearest, "; variant figure implies", round(vi))
