"""Verify amc_practice_amc8_number_theory_template:c1-325 (answer 96, index 1) and every spoken number."""
from math import gcd

CHOICES = [48, 96, 192, 360, 540]
CORRECT_INDEX = 1


def biggest_tile(w, h):
    # largest square side t (whole cm) that covers w x h exactly
    return max(t for t in range(1, min(w, h) + 1) if w % t == 0 and h % t == 0)


def smallest_square(w, h):
    # smallest square side s filled by copies all turned the same way
    s = 1
    while not (s % w == 0 and s % h == 0):
        s += 1
    return s


def solve(tile, square, limit=400):
    out = []
    for w in range(1, limit):
        for h in range(w, limit):
            if biggest_tile(w, h) == tile and smallest_square(w, h) == square:
                out.append((w, h))
    return out


# ---- main question
all_rects = solve(6, 90)
assert all_rects == [(6, 90), (18, 30)], all_rects
rects = [r for r in all_rects if 6 not in r]
assert rects == [(18, 30)]
w, h = rects[0]
P = 2 * (w + h)
assert P == 96 and CHOICES[CORRECT_INDEX] == P

# solution 1 (spoken numbers)
sides = [s for s in range(6, 91, 6) if 90 % s == 0]
assert sides == [6, 18, 30, 90]
assert biggest_tile(18, 30) == 6 and smallest_square(18, 30) == 90
assert 90 // 18 == 5 and 90 // 30 == 3   # 5 copies across (18 wide), 3 rows down (30 tall)
assert biggest_tile(18, 90) == 18 and biggest_tile(30, 90) == 30
assert biggest_tile(30, 30) == 30 and biggest_tile(18, 18) == 18 and biggest_tile(90, 90) == 90
assert 2 * 18 == 36 and 2 * 30 == 60 and 36 + 60 == 96

# solution 2: GCF x LCM = product
assert 6 * 90 == 540 == 18 * 30
assert 540 // 36 == 15 and 36 * 15 == 540
pairs = [(a, 15 // a) for a in range(1, 16) if 15 % a == 0 and a <= 15 // a and gcd(a, 15 // a) == 1]
assert pairs == [(1, 15), (3, 5)]
assert (6 * 1, 6 * 15) == (6, 90) and (6 * 3, 6 * 5) == (18, 30)

# traps (as spoken)
assert 18 + 30 == 48 == CHOICES[0]                 # A: half the way around
assert 2 * 96 == 192 == CHOICES[2]                 # C: doubled a second time (bank note)
assert 2 * (6 + 90) == 192                          # C: kept the 6 by 90 rectangle
assert 4 * 90 == 360 == CHOICES[3]                 # D: perimeter of the 90 square
assert 18 * 30 == 540 == CHOICES[4]                # E: area

# ---- variant: tile 4, square 84, no side 4
v_all = solve(4, 84)
assert v_all == [(4, 84), (12, 28)], v_all
v = [r for r in v_all if 4 not in r]
assert v == [(12, 28)]
VP = 2 * sum(v[0])
assert VP == 80
assert 4 * 84 == 336 and 336 // 16 == 21 and 336 % 16 == 0
assert 4 * 3 == 12 and 4 * 7 == 28 and 4 * 1 == 4 and 4 * 21 == 84
assert 2 * 12 == 24 and 2 * 28 == 56 and 24 + 56 == 80

# ---- off-scale check for pre-pause figures
def nearest(x):
    return min(CHOICES, key=lambda c: abs(c - x))

TILE_PX = 40          # the 6 cm tile in the rectangle panel
RECT_PX = (352, 160)  # rectangle panel (aspect 2.2, true 30:18 = 1.67)
SQUARE_PX = 420       # the 90 cm square panel; one rectangle copy drawn in its corner at RECT_PX
r_cm = [d / TILE_PX * 6 for d in RECT_PX]
p1 = 2 * sum(r_cm)
c_cm = [d / SQUARE_PX * 90 for d in RECT_PX]
p2 = 2 * sum(c_cm)
print("rect measured by tile:", r_cm, "perimeter", p1, "nearest", nearest(p1))
print("copy measured by square:", c_cm, "perimeter", p2, "nearest", nearest(p2))
assert nearest(p1) != 96 and nearest(p2) != 96
assert RECT_PX[0] / RECT_PX[1] > 2.0               # far from the true 5:3 shape

print("OK: answer", P, "variant", VP)
