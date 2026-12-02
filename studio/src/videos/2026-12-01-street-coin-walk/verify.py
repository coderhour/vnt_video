"""Verify amc_practice_amc8_counting_template:c1-477 (coin walk on a 3x3 street grid) and every spoken number."""
from fractions import Fraction as F
from itertools import product
from math import comb

W, H = 3, 3          # grid 3 blocks wide, 3 tall; A=(0,0), B=(3,3)
P = (3, 1)
CHOICES = [F(3, 16), F(1, 5), F(1, 4), F(5, 16), F(3, 8)]
CORRECT = 3


def walks(w, h):
    """All walks A->B with their exact probability. Returns list of (path, prob, flips)."""
    out = []

    def go(x, y, path, prob, flips):
        if (x, y) == (w, h):
            out.append((path, prob, flips))
            return
        if x < w and y < h:          # both moves allowed: fair coin
            go(x + 1, y, path + [(x + 1, y)], prob / 2, flips + 1)
            go(x, y + 1, path + [(x, y + 1)], prob / 2, flips + 1)
        elif x == w:                 # right edge: forced up
            go(x, y + 1, path + [(x, y + 1)], prob, flips)
        else:                        # top edge: forced right
            go(x + 1, y, path + [(x + 1, y)], prob, flips)

    go(0, 0, [(0, 0)], F(1), 0)
    return out


def p_through(pt, w=W, h=H):
    return sum(pr for path, pr, _ in walks(w, h) if pt in path)


ws = walks(W, H)
assert sum(pr for _, pr, _ in ws) == 1
ans = p_through(P)
assert ans == F(5, 16) == CHOICES[CORRECT], ans

# hook: six corners where the coin doesn't matter (right edge y<3, top edge x<3; B excluded)
forced = [(x, y) for x in range(W + 1) for y in range(H + 1) if (x, y) != (W, H) and (x == W or y == H)]
assert len(forced) == 6
assert (W + 1) * (H + 1) == 16

# Solution 1: two ways into P
left = (2, 1)
routes_left = comb(3, 1)                     # 3 short routes to (2,1)
assert routes_left == 3
assert p_through(left) == 3 * F(1, 8) == F(3, 8)
from_left = F(3, 8) * F(1, 2)
assert from_left == F(3, 16)
below = (3, 0)
assert p_through(below) == F(1, 8)           # right, right, right
from_below = F(1, 8) * 1                     # forced up
assert F(1, 8) == F(2, 16)
assert from_left + from_below == F(3, 16) + F(2, 16) == F(5, 16)
# both ways can't happen together
assert all(not (left in path and below in path) for path, _, _ in ws)
assert sum(pr for path, pr, _ in ws if P in path and left in path) == F(3, 16)
assert sum(pr for path, pr, _ in ws if P in path and below in path) == F(1, 8)

# Solution 2: flip four coins in advance; pass P iff at least 3 of 4 say right
def follow(coins, w=W, h=H):
    x = y = 0
    path = [(0, 0)]
    it = iter(coins)
    while (x, y) != (w, h):
        if x < w and y < h:
            c = next(it)
            if c == 'R':
                x += 1
            else:
                y += 1
        elif x == w:
            y += 1
        else:
            x += 1
        path.append((x, y))
    return path

strings = [''.join(s) for s in product('RU', repeat=6)]
# use 6 coins (enough for any walk); passing P depends only on the first 4
good4 = {s[:4] for s in strings if P in follow(s)}
assert all((P in follow(s)) == (s[:4].count('R') >= 3) for s in strings)
assert len(good4) == 5 == comb(4, 3) + comb(4, 4)
assert sorted(good4) == sorted(['RRRU', 'RRUR', 'RURR', 'URRR', 'RRRR'])
assert 2 ** 4 == 16
assert F(len(good4), 16) == ans
assert F(2, 16) == F(1, 8)                   # RRR appears twice (RRRU, RRRR)

# Traps
# 3/16: only the way in from the left
assert from_left == CHOICES[0]
# 1/5: all 20 routes treated as equally likely; 4 pass P
assert len(ws) == 20 == comb(6, 3)
assert sum(1 for path, _, _ in ws if P in path) == 4
assert F(4, 20) == F(1, 5) == CHOICES[1]
# routes differ: RRRUUU = 1/8, RURURU = 1/32
probs = {''.join('R' if b[0] > a[0] else 'U' for a, b in zip(p, p[1:])): pr for p, pr, _ in ws}
assert probs['RRRUUU'] == F(1, 8)
assert probs['RURURU'] == F(1, 32)
assert F(1, 8) / F(1, 32) == 4
# 1/4: flipping a coin at the bottom right corner too
wrong_below = F(1, 8) * F(1, 2)
assert wrong_below == F(1, 16)
assert from_left + wrong_below == F(4, 16) == F(1, 4) == CHOICES[2]
# 3/8: stopping at the corner left of P, forgetting its last flip
assert p_through(left) == CHOICES[4]
assert len(set(CHOICES)) == 5

# Variant: same grid, Q = (3,2), one block above P
Q = (3, 2)
vq = p_through(Q)
assert vq == F(1, 2), vq
assert comb(4, 2) == 6
assert p_through((2, 2)) == 6 * F(1, 16) == F(6, 16) == F(3, 8)
assert F(3, 8) * F(1, 2) == F(3, 16)
assert p_through(P) == F(5, 16)             # from below Q: through P, then forced up
assert all((Q in path) == (((2, 2), Q) in list(zip(path, path[1:])) or P in path) for path, _, _ in ws)
assert F(3, 16) + F(5, 16) == F(8, 16) == F(1, 2)
# coin check: at least 3 rights among 5 coins
assert all((Q in follow(s)) == (s[:5].count('R') >= 3) for s in strings)
assert comb(5, 3) + comb(5, 4) + comb(5, 5) == 10 + 5 + 1 == 16
assert 2 ** 5 == 32 and F(16, 32) == F(1, 2)
assert vq not in CHOICES

print("all checks pass: answer", ans, "(index", CORRECT, ") variant", vq)
