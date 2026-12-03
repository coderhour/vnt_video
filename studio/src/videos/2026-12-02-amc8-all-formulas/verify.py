"""Checks every example answer and every number said in the traps (content.py). Run: python3 verify.py"""
from fractions import Fraction as Fr
from itertools import combinations, product
from math import comb, gcd, pi

ok = 0


def check(name, got, want):
    global ok
    assert got == want, f'{name}: got {got}, want {want}'
    ok += 1


# 1 percent: 100 → ×5/4 → ×4/5; trap: +5% → 105
check('percent', 100 * Fr(5, 4) * Fr(4, 5), 100)
check('percent mid', 100 * Fr(5, 4), 125)
check('percent trap', 100 * Fr(105, 100), 105)
# 2 ratio 2:5 of 35 → blue 25, red 10; trap 2/5 of 35 = 14
check('ratio', 35 // 7 * 5, 25); check('ratio red', 35 * Fr(2, 7), 10); check('ratio trap', 35 * Fr(2, 5), 14)
# 3 mean: 4×80 = 320, 5×82 = 410 → 90; trap (3×10 + 2×20)/5 = 14
check('mean', 5 * 82 - 4 * 80, 90); check('mean check', Fr(320 + 90, 5), 82)
check('mean trap', Fr(3 * 10 + 2 * 20, 5), 14)
# 4 rate: 12 mi @12, 12 mi @6 → 24 / 3 = 8; trap (12+6)/2 = 9
check('rate', Fr(24, Fr(12, 12) + Fr(12, 6)), 8); check('rate trap', (12 + 6) / 2, 9)
# 5 exponents: 2^3 · 4^2 = 2^7
check('exp', 2**3 * 4**2, 2**7); check('exp trap', 2**12 != 2**7, True)
# 6 repeating: 0.363636... = 36/99 = 4/11
check('rep', Fr(36, 99), Fr(4, 11)); check('rep float', abs(4 / 11 - 0.363636363636) < 1e-9, True)
# 7 place value: flip grows by 36 → digit gap 4; e.g. 15 → 51
gaps = {b - a for a in range(1, 10) for b in range(10) if (10 * b + a) - (10 * a + b) == 36}
check('place value', gaps, {4}); check('place 15', 51 - 15, 36)
# 8 odd sum 1..39 = 400, 20 terms; trap 19
odds = list(range(1, 40, 2)); check('odd count', len(odds), 20); check('odd sum', sum(odds), 400)
check('odd sum formula', 20 * (1 + 39) // 2, 400); check('odd trap', (39 - 1) // 2, 19)
# 9 octagon: (8-2)·180 = 1080, /8 = 135
check('octagon sum', (8 - 2) * 180, 1080); check('octagon', 1080 / 8, 135)
# 10 parallel: co-interior 180 - 70 = 110
check('co-interior', 180 - 70, 110)
# 11 triangle: base 8 on (0,0)-(8,0), apex (11,5) outside → shoelace area 20
def shoelace(p):
    return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) / 2
check('triangle outside', shoelace([(0, 0), (8, 0), (11, 5)]), 20)
# 12 trapezoid 6,10,h5 → 40; trap 80
check('trapezoid', Fr(6 + 10, 2) * 5, 40); check('trapezoid trap', (6 + 10) * 5, 80)
# 13 9×12 diagonal 15; 4,5,6 not right; 6,8,10 is
check('diag', 9**2 + 12**2, 15**2); check('456', 4**2 + 5**2 == 6**2, False); check('41', 4**2 + 5**2, 41)
check('6810', 6**2 + 8**2, 10**2)
# 14 circle C = 10π → r 5, A 25π; trap r=10 → 100π (4×)
r = 10 / 2; check('circle r', r, 5); check('circle A', r**2, 25); check('circle trap', 10**2 / 25, 4)
# 15 sector r6, 90° → 9π; arc 3π
check('sector', Fr(90, 360) * 36, 9); check('arc', Fr(90, 360) * 12, 3)
# 16 scale 3 → area 9
check('scale', 3**2, 9)
# 17 cylinder r3 h10 → 90π; trap r6 → 360π
check('cyl', 3**2 * 10, 90); check('cyl trap', 6**2 * 10, 360)
# 18 all-odd-digit 3-digit numbers = 125; 3-digit numbers = 900
check('odd digits', sum(1 for n in range(100, 1000) if all(int(d) % 2 for d in str(n))), 125)
check('3-digit', len(range(100, 1000)), 900)
# 19 handshakes C(7,2) = 21; ordered 42
check('handshakes', len(list(combinations(range(7), 2))), 21); check('pres/vp', 7 * 6, 42)
# 20 1..30 multiples of 2 or 3 = 20; parts 15, 10, 5
check('pie', sum(1 for n in range(1, 31) if n % 2 == 0 or n % 3 == 0), 20)
check('pie parts', (30 // 2, 30 // 3, 30 // 6), (15, 10, 5))
check('pie overlap list', [n for n in range(1, 31) if n % 6 == 0], [6, 12, 18, 24, 30])
# 21 3 coins at least one head = 7/8
check('coins', Fr(sum(1 for c in product('HT', repeat=3) if 'H' in c), 8), Fr(7, 8))
# 22 rectangles in 3×3 grid = 36; squares 14
rects = sum(1 for x1, x2 in combinations(range(4), 2) for y1, y2 in combinations(range(4), 2))
check('rects', rects, 36); check('C(4,2)', comb(4, 2), 6)
check('squares', sum((3 - k + 1) ** 2 for k in range(1, 4)), 14)
# 23 painted 5×5×5: unpainted = 27; trap 64
n = 5
unp = sum(1 for x, y, z in product(range(n), repeat=3) if all(0 < c < n - 1 for c in (x, y, z)))
check('painted', unp, 27); check('painted trap', 4**3, 64)
faces = {}
for x, y, z in product(range(n), repeat=3):
    k = sum(c in (0, n - 1) for c in (x, y, z)); faces[k] = faces.get(k, 0) + 1
check('painted formula', faces, {3: 8, 2: 12 * (n - 2), 1: 6 * (n - 2) ** 2, 0: (n - 2) ** 3})
# 24 socks 3 colors → 4 (3 can all differ, 4 can't)
check('socks 3 can fail', len(set('RGB')) == 3, True)
check('socks 4', all(len(set(c)) < 4 for c in product('RGB', repeat=4)), True)
# 25 7236 divisible by 9, digit sum 18; 15 not divisible by 6
check('7236', (7 + 2 + 3 + 6, 7236 % 9), (18, 0)); check('15/6', (1 + 5, 15 % 6 != 0), (6, True))
# 26 lcm(12,18) = 36; 12·18 = 216; gcd·lcm = ab
lcm = 12 * 18 // gcd(12, 18)
check('lcm', lcm, 36); check('12x18', 12 * 18, 216); check('gcd*lcm', gcd(12, 18) * lcm, 216)
# 27 divisors of 72 = 12; trap 6
check('d(72)', sum(1 for d in range(1, 73) if 72 % d == 0), 12); check('72', 2**3 * 3**2, 72)
# 28 units digit of 3^20 = 1; cycle 3,9,7,1
check('3^20', pow(3, 20, 10), 1); check('cycle', [pow(3, k, 10) for k in range(1, 7)], [3, 9, 7, 1, 3, 9])
# 29 51² − 49² = 200; trap (51−49)² = 4
check('dos', 51**2 - 49**2, 200); check('dos trap', (51 - 49) ** 2, 4)

print(f'all {ok} checks pass')
