"""verify.py for 2026-12-21-hypotenuse-sixty-five (amc_practice_amc8_mock_test_template:c2-493)."""
from math import gcd, isqrt
import json, subprocess

def tris(c):
    """Right triangles (a<b<c), whole sides, hypotenuse c."""
    return [(a, isqrt(c*c - a*a)) for a in range(1, c)
            if isqrt(c*c - a*a)**2 == c*c - a*a and a < isqrt(c*c - a*a)]

def prim(c):
    return [t for t in tris(c) if gcd(t[0], t[1]) == 1]

# --- main answer
T = tris(65)
assert T == [(16, 63), (25, 60), (33, 56), (39, 52)], T
choices = [1, 2, 3, 4, 5]; correct_index = 3
assert len(T) == choices[correct_index] == 4
assert 65 * 65 == 4225
# no a == b possible (would need 2a^2 = 4225)
assert 4225 % 2 == 1
# short leg is at most 45: 2a^2 < 4225
assert max(a for a in range(1, 65) if 2*a*a < 4225) == 45
assert 45*45 == 2025 and 2*2025 < 4225 and 2*46*46 > 4225

# --- Solution 1: building blocks
assert 65 == 5 * 13
assert tris(5) == [(3, 4)] and tris(13) == [(5, 12)] and tris(1) == []
assert (3*13, 4*13) == (39, 52)
assert (5*5, 12*5) == (25, 60)
# common factor of the two legs must divide 65 (it divides c too)
for a, b in T:
    g = gcd(a, b)
    assert 65 % g == 0
    assert gcd(gcd(a, b), 65) == g
assert sorted(gcd(a, b) for a, b in T) == [1, 1, 5, 13]
# recipe: legs m^2-k^2, 2mk, hyp m^2+k^2 ; m^2+k^2=65
mk = [(m, k) for m in range(1, 9) for k in range(1, m) if m*m + k*k == 65]
assert mk == [(7, 4), (8, 1)], mk
assert (8*8 - 1, 2*8*1) == (63, 16) and 64 + 1 == 65
assert (7*7 - 4*4, 2*7*4) == (33, 56) and 49 + 16 == 65
# check k = 1..5 (k < m means 2k^2 < 65 -> k<=5)
assert max(k for k in range(1, 9) if 2*k*k < 65) == 5
for k, ok in zip(range(1, 6), [True, False, False, True, False]):
    assert (isqrt(65 - k*k)**2 == 65 - k*k) == ok, k
assert [65 - k*k for k in range(1, 6)] == [64, 61, 56, 49, 40]
assert prim(65) == [(16, 63), (33, 56)]
for m, k in [(8, 1), (7, 4)]:
    assert gcd(m, k) == 1 and (m + k) % 2 == 1   # recipe conditions as spoken
# spoken checks
assert 16*16 == 256 and 63*63 == 3969 and 256 + 3969 == 4225
assert 33*33 == 1089 and 56*56 == 3136 and 1089 + 3136 == 4225
assert 39*39 == 1521 and 52*52 == 2704 and 1521 + 2704 == 4225
assert 25*25 == 625 and 60*60 == 3600 and 625 + 3600 == 4225
assert 3*3 + 4*4 == 25 and 5*5 + 12*12 == 169

# --- Solution 2: list the long leg b = 46..64; a^2 = (65-b)(65+b)
assert 45*45 == 2025 and 2*2025 < 4225 and 2*46*46 >= 4225   # long leg: b^2 >= 4225/2 -> b >= 46
rows = {b: (65 - b) * (65 + b) for b in range(46, 65)}
assert all(rows[b] == 4225 - b*b for b in rows)
hits = [b for b in range(64, 45, -1) if isqrt(rows[b])**2 == rows[b]]
assert hits == [63, 60, 56, 52], hits
assert [isqrt(rows[b]) for b in hits] == [16, 25, 33, 39]
assert (65 - 64, 65 + 64, rows[64]) == (1, 129, 129) and isqrt(129)**2 != 129
assert (65 - 63, 65 + 63, rows[63]) == (2, 128, 256) and 16*16 == 256
# sol1 "short legs": hyp 5 -> short leg 1..3 ; hyp 13 -> short leg 1..9
assert max(a for a in range(1, 5) if 2*a*a < 25) == 3
assert max(a for a in range(1, 13) if 2*a*a < 169) == 9   # spoken "one to nine"
assert [a for a in range(1, 10) if isqrt(169 - a*a)**2 == 169 - a*a] == [5]
assert [a for a in range(1, 4) if isqrt(25 - a*a)**2 == 25 - a*a] == [3]
# "65 itself too big": legs multiples of 65 would be >= 65
# --- Traps (as spoken), computed from T
A = sum(1 for a, b in T if a * 4 == b * 3)            # only scaling 3-4-5
B = len(T) - len(prim(65))                            # only scaled ones
C = len([b for b in hits if b >= 53])                 # list stopped before 52
E = len(T) + len([(0, 65)] if 0*0 + 65*65 == 4225 else [])  # counting a leg of zero
assert (A, B, C, E) == (1, 2, 3, 5)
assert sorted({A, B, C, E, len(T)}) == choices

# --- Variant: hypotenuse 125
V = tris(125)
assert V == [(35, 120), (44, 117), (75, 100)], V
assert 125 == 5 * 25 == 5**3
assert tris(25) == [(7, 24), (15, 20)]
assert (7*5, 24*5) == (35, 120) and (15*5, 20*5) == (75, 100)
assert (3*25, 4*25) == (75, 100)  # same triangle as 15-20-25 scaled: no double count
assert [(m, k) for m in range(1, 12) for k in range(1, m) if m*m + k*k == 125] == [(10, 5), (11, 2)]
assert gcd(10, 5) == 5  # 10,5 share a factor -> not brand new (gives 75,100 again)
assert (10*10 - 25, 2*10*5) == (75, 100)
assert (11*11 - 4, 2*11*2) == (117, 44) and 121 + 4 == 125
assert prim(125) == [(44, 117)]
assert prim(25) == [(7, 24)] and prim(5) == [(3, 4)]
assert sorted({gcd(a, b) for a, b in V}) == [1, 5, 25]
assert 121 + 4 == 125 and 117 == 121 - 4 and 44 == 2 * 11 * 2
assert 2 + 1 == 3 == len(V)

# --- Off-scale check: the pre-pause figure is a right triangle with hypotenuse labelled 65 and legs "?".
# Don't draw legs in a 3:4 (or 16:63 etc.) ratio that matches a real answer: use legs 1 : 1.9 (not 39:52, 25:60, 33:56, 16:63)
ratio = 1.9
real = [b / a for a, b in T]
assert all(abs(ratio - r) > 0.15 for r in real), real

# --- narration numbers check
try:
    n = json.load(open(__file__.replace('verify.py', 'narration.json')))
    lines = [l for s in n['scenes'] for l in s['lines']]
    print('lines:', len(lines))
    assert 46 <= len(lines) <= 50
except FileNotFoundError:
    pass
print('OK: answer 4 (choice D), variant 3')
