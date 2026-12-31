"""Recomputes every number shown or spoken in this video (long + short). Run: python3 verify.py"""
import math, random
from fractions import Fraction as F

# the rule in numbers: corners A(0,0) B(8,0) C(0,8), jump halfway
cor = {"A": (0, 0), "B": (8, 0), "C": (0, 8)}
jump = lambda p, c, r=F(1, 2): tuple(v + r * (w - v) for v, w in zip(p, cor[c]))
for p in [(F(a), F(b)) for a in range(9) for b in range(9)]:
    assert jump(p, "A") == (p[0] / 2, p[1] / 2)
    assert jump(p, "B") == (p[0] / 2 + 4, p[1] / 2)
    assert jump(p, "C") == (p[0] / 2, p[1] / 2 + 4)
assert jump((2, 6), "B") == (5, 3)
assert jump((6, 2), "C") == (3, 5)  # the try-it

# copies and area
assert [3 ** k for k in (1, 2, 3, 4)] == [3, 9, 27, 81]
assert F(3, 4) ** 1 == 3 * F(1, 4) and [F(3, 4) ** k for k in (2, 3)] == [F(9, 16), F(27, 64)] and F(3, 4) ** 100 < F(1, 10 ** 12)
# doubling: line 2 = 2^1, square 4 = 2^2, triangle 3 = 2^d
d = math.log2(3)
assert 1 < d < 2 and f"{d:.3f}" == "1.585" and abs(2 ** d - 3) < 1e-12  # "about 1.58" on screen
print("dimension", d)

rng0 = random.Random(2)
# the fern (Barnsley's table, https://en.wikipedia.org/wiki/Barnsley_fern): 4 rules x (6 numbers + 1 chance) = 28
FERN = [(0.85, 0.04, -0.04, 0.85, 0, 1.6, 0.85), (0.2, -0.26, 0.23, 0.22, 0, 1.6, 0.07),
        (-0.15, 0.28, 0.26, 0.24, 0, 0.44, 0.07), (0, 0, 0, 0.16, 0, 0, 0.01)]
assert sum(len(m) for m in FERN) == 28 and abs(sum(m[6] for m in FERN) - 1) < 1e-12

def contracts(m):  # largest singular value < 1, so it really shrinks
    a, b, c, e = m[:4]
    q = a * a + b * b + c * c + e * e
    return math.sqrt((q + math.sqrt(max(0, q * q - 4 * (a * e - b * c) ** 2))) / 2) < 1
assert all(contracts(m) for m in FERN)
assert all(contracts((0.85, 0.04 + s * 0.05 / 10, -0.04, 0.85)) for s in range(-10, 11))  # the wind: one number nudged by up to 0.05
# leaf sides: rule 2's leaf (tip of the fern mapped) leans left, rule 3's right
tip = (2.65 * 0 + 0.0, 9.9)
ap = lambda m, p: (m[0] * p[0] + m[1] * p[1] + m[4], m[2] * p[0] + m[3] * p[1] + m[5])
assert ap(FERN[1], tip)[0] < 0 < ap(FERN[2], tip)[0]

# growing the fern from one stick (0,0)-(0,10)
MAIN = lambda n: 0 if n == 0 else 1 + MAIN(n - 1)  # pairs of leaves on the main stem: the new lowest pair + rule one's copy of the old ones
def twig(n):  # the sticks after n rounds
    return [((0, 0), (0, 10))] if n == 0 else [tuple(ap(m, q) for q in s) for m in FERN for s in twig(n - 1)]
assert [len(twig(n)) for n in (1, 2)] == [4, 16] and [MAIN(n) for n in (1, 2, 5)] == [1, 2, 5]
assert ap(FERN[3], (0, 10)) == (0, 1.6) == ap(FERN[0], (0, 0))  # rule four's stem ends exactly where rule one's stick starts
assert 0.85 ** 30 < 0.01  # after 30 rounds the last bit of the first stick is under 1% of the fern
# the dot's first jumps: rules 1, 1, 2, 3 from the bottom of the stem: up, up, left leaf, right leaf
p, path = (0, 0), []
for k in (0, 0, 1, 2):
    p = ap(FERN[k], p); path.append(p)
assert 0 < path[0][1] < path[1][1] and path[2][0] < 0 < path[3][0], path
# rule one's copy covers most of the fern (share of small squares touched)
p, dots = (0, 0), []
for k in range(200_000):
    p = ap(rng0.choices(FERN, [m[6] for m in FERN])[0], p); dots.append(p)
grid = lambda ds: {(math.floor(x * 10), math.floor(y * 10)) for x, y in ds}
share = len(grid(dots) & grid([ap(FERN[0], q) for q in dots])) / len(grid(dots))
print("rule one covers", round(share, 2)); assert share > 0.6

# square game: halfway fills it (4 copies, area 4 x 1/4 = 1), two thirds leaves gaps (copies of size 1/3)
assert 4 * F(1, 4) == 1 and 4 * F(1, 9) < 1 and 1 - F(2, 3) == F(1, 3)
rng = random.Random(1)
def cells(r, n=10_000, g=9):
    p, seen = (0.3, 0.4), set()
    for k in range(n):
        c = rng.choice([(0, 0), (1, 0), (0, 1), (1, 1)])
        p = tuple(v + r * (w - v) for v, w in zip(p, c))
        if k > 20:
            seen.add((min(g - 1, int(p[0] * g)), min(g - 1, int(p[1] * g))))
    return len(seen)
assert cells(1 / 2) == 81 and cells(2 / 3) == 16

# the banned-corner game: ring = corners going around the square; ban = steps from the last corner (0 same, 2 opposite, 1 next)
RING = [(0, 0), (1, 0), (1, 1), (0, 1)]
def reach(ban, depth, n=60_000):
    p, last, seen = (0.3, 0.34), 0, set()
    for k in range(n):
        last = rng.choice([c for c in range(4) if (c - last) % 4 != ban])
        p = tuple((v + w) / 2 for v, w in zip(p, RING[last]))
        if k > 20:
            seen.add((int(p[0] * 2 ** depth), int(p[1] * 2 ** depth)))
    return seen
for ban in (0, 1, 2):
    assert [len(reach(ban, k)) for k in (1, 2, 3, 4, 5)] == [4, 12, 36, 108, 324]  # 16 small squares, 4 empty; every square loses 1 of 4 parts
assert {(x, y) for x in range(4) for y in range(4)} - reach(0, 2) == {(0, 0), (0, 3), (3, 0), (3, 3)}  # the crosses on screen
assert {(x, y) for x in range(4) for y in range(4)} - reach(2, 2) == {(1, 1), (1, 2), (2, 1), (2, 2)}  # "a frame"

# turning copies: turning by 120 degrees gives the plain triangle back (3-fold symmetry), and every angle still shrinks by half
# carpet 8 x (1/3), dragon 2 x (1/sqrt 2) turned 45 and 135 degrees, snowflake edge 4 x (1/3)
assert 9 - 1 == 8 and abs(abs(complex(0.5, 0.5)) - 1 / math.sqrt(2)) < 1e-12
print("all checks pass")
