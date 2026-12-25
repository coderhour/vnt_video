"""Verify amc_practice_amc8_mock_test_template:c2-396 (answer 24, choice B) from coordinates."""
import cmath, math
choices = [12, 24, 32, 42, 48]; correct_index = 1
def ang(v, p, q): return abs(math.degrees(cmath.phase((p - v) / (q - v))))
def build(p, bad):
    """Base angles p, angle BAD = bad; None if D or E falls off its side."""
    h = math.tan(math.radians(p)); A, B, C = 1j * h, -1 + 0j, 1 + 0j
    if not 0 < bad < 180 - 2 * p: return None
    D = complex(h * math.tan(math.radians(bad - (90 - p))), 0)
    E = A + (C - A) / abs(C - A) * abs(A - D)
    if not (-1 < D.real < 1 and abs(E - A) < abs(C - A)): return None
    return {k: round(v, 6) for k, v in dict(B=ang(B, A, C), C=ang(C, A, B), BAC=ang(A, B, C), BAD=ang(A, B, D), DAE=ang(A, D, E),
            ADE=ang(D, A, E), AED=ang(E, A, D), ADC=ang(D, A, C), x=ang(D, E, C)).items()}
n = 0
for p10 in range(5, 900, 5):
    g = build(p10 / 10, 48)
    if g:
        n += 1; p = p10 / 10
        assert g['x'] == 24 and abs(g['AED'] - p - 24) < 1e-5 and g['ADE'] == g['AED'] and abs(g['ADC'] - p - 48) < 1e-5
        assert abs(g['ADC'] - g['ADE'] - g['x']) < 1e-5
assert n > 80 and choices[correct_index] == 24
assert all(build(p, 48) for p in range(1, 61)) and not build(66, 48)   # recap: any base angle up to 60 can be drawn; from 66 on it can't
# solution 2: base angle 50
g = build(50, 48)
assert g == dict(B=50, C=50, BAC=80, BAD=48, DAE=32, ADE=74, AED=74, ADC=98, x=24) and 180 - 32 == 148 == 2 * 74
# traps
assert 48 / 2 / 2 == choices[0] and choices[4] == g['BAD'] and 90 - 48 == choices[3] and 2 * 32 == 64 and choices[2] == g['DAE']
h = build(42, 48); assert h['ADC'] == 90 and h['B'] == 42           # AD straight up on BC -> angle B = 42 (x is still 24)
assert h['x'] == 24
# variant: x = 17 -> BAD, scanned over every BAD and several base angles
for p in (20, 35, 50, 60):
    assert [b for b in range(1, 180) if (k := build(p, b)) and k['x'] == 17] == [34]
# drawn figure (off scale): p = 42, BAD drawn 60, x drawn 30
A, B, C, D, E = 700+249.8j, 200+700j, 1200+700j, 795.7+700j, 1041.9+557.8j
assert abs(ang(B, A, C) - 42) < .05 and abs(ang(A, B, D) - 60) < .05 and abs(ang(D, E, C) - 30) < .1 and abs(abs(A - D) - abs(A - E)) < .3
assert abs(ang(A, C, E)) < .05 and min(choices, key=lambda c: abs(c - 30)) == 32
print('verified: 24 (B), variant 34;', n, 'base angles tried')
