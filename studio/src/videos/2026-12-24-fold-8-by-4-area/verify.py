"""Verify c1-951: 8 x 4 rectangle ABCD folded so A lands on C; area of the folded shape. y up, A(0,0) B(W,0) C(W,H) D(0,H)."""
from fractions import Fraction as Fr

CHOICES = [10, 12, 16, 22, 32]
CORRECT_INDEX = 3


def area(p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / Fr(2)


def fold(W, H):
    a, b, c = 2 * W, 2 * H, W * W + H * H                       # points as far from A as from C
    refl = lambda p: tuple(q - 2 * n * (a * p[0] + b * p[1] - c) / Fr(a * a + b * b) for q, n in zip(p, (a, b)))
    E, F = (Fr(c, a), Fr(0)), (Fr(c - b * H, a), Fr(H))
    A, B, C, Dd = (Fr(0), Fr(0)), (Fr(W), Fr(0)), (Fr(W), Fr(H)), (Fr(0), Fr(H))
    assert refl(A) == C and refl(E) == E and refl(F) == F
    D2 = refl(Dd)
    stay, flap = [E, B, C, F], [E, C, D2, F]                    # the still half, and the flap after the fold
    # brute force: is each small cell's centre covered by the still half or by the flap?
    def inside(p, q):
        s = [(q[(i + 1) % 4][0] - q[i][0]) * (p[1] - q[i][1]) - (q[(i + 1) % 4][1] - q[i][1]) * (p[0] - q[i][0]) for i in range(4)]
        return all(v >= 0 for v in s) or all(v <= 0 for v in s)
    fs, ff = [[(float(x), float(y)) for x, y in q] for q in (stay, flap)]
    n = 20
    one = two = 0
    for i in range(W * n):
        for j in range(2 * W * n):
            p = ((i + .5) / n, (j + .5) / n)
            u, v = inside(p, fs), inside(p, ff)
            one += u or v
            two += u and v
    return E, F, D2, stay, flap, one / n / n, two / n / n


E, F, D2, stay, flap, seen, dbl = fold(8, 4)
print("E", E, "F", F, "D'", D2, "grid area seen", seen, "doubled", dbl)
assert E == (5, 0) and F == (3, 4) and D2 == (Fr(24, 5), Fr(32, 5))
C, B = (8, 4), (8, 0)
over = area([E, C, F])
assert over == 10 and 8 * 4 - over == 22 == CHOICES[CORRECT_INDEX]
assert abs(seen - 22) < 0.3 and abs(dbl - 10) < 0.3
# solution 1
assert 8 * 8 == 64 and 2 * 8 == 16 and 4 * 4 == 16 and 64 + 16 == 80 == 16 * 5 and (8 - 5) ** 2 + 4 ** 2 == 5 ** 2
assert (8 - E[0], 4 - E[1]) == F and 8 - F[0] == 5               # half turn sends E to F, so CF = AE = 5
# solution 2: three triangles
assert area([E, B, C]) == 6 and area([C, D2, F]) == 6 and 6 + 6 + 10 == 22
assert (8 - 5, 4, 5) == (3, 4, 5) and 3 + 5 == 8 and 3 * 4 == 12
sums = [k / 100 + ((k / 100) ** 2 + 16) ** .5 for k in range(0, 801)]    # EB + EC grows with EB: only EB = 3 gives 8
assert all(u < v for u, v in zip(sums, sums[1:])) and abs(sums[300] - 8) < 1e-9
# traps
assert over == CHOICES[0] and 32 - 10 - 10 == 6 + 6 == 12 == CHOICES[1]
assert area(stay) == area(flap) == 16 == CHOICES[2] and 16 + 6 == 22 and 8 * 4 == CHOICES[4]
# figure before the pause: FLAT rectangle drawn 8 : 4.6, no crease, no folded outline
assert min(CHOICES, key=lambda c: abs(c - 8 * 4.6)) == 32

# variant 18 x 6
E, F, D2, stay, flap, seen, dbl = fold(18, 6)
print("variant E", E, "F", F, "D'", D2)
assert E == (10, 0) and F == (8, 6) and area([E, (18, 6), F]) == 30 and 18 * 6 == 108 and 108 - 30 == 78
assert abs(seen - 78) < 0.6
assert 18 ** 2 == 324 and 2 * 18 == 36 == 6 ** 2 and 324 + 36 == 360 == 36 * 10 and 8 ** 2 + 6 ** 2 == 10 ** 2
print("answer 22, variant 78, all checks pass")
