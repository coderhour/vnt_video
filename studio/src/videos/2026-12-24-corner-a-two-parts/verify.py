"""Verify amc_practice_amc8_geometry_template:c1-069 (answer 120, choice E) from coordinates."""
import cmath, math
choices = [80, 90, 100, 110, 120]; correct_index = 4
def ang(v, p, q): return abs(math.degrees(cmath.phase((p - v) / (q - v))))
def build(d):
    """B left, D right on the x-axis, AC = CD = 1, angle D = d; B is the other point of line BD with AB = AC."""
    t = math.radians(d); D = 0j; C = -1 + 0j
    A = -2 * math.cos(t) * cmath.exp(-1j * t)          # AC = CD: AD = 2 cos d
    B = complex(2 * A.real - C.real, 0)                # mirror C across the foot of the height from A
    assert abs(abs(A - B) - 1) < 1e-9 and abs(abs(A - C) - 1) < 1e-9 and abs(C - D) == 1
    assert B.real < C.real < D.real                    # C is on side BD
    return dict(D=ang(D, A, B), CAD=ang(A, C, D), ACB=ang(C, A, B), ACD=ang(C, A, D), B=ang(B, A, C), BAC=ang(A, B, C), BAD=ang(A, B, D))
def r(d): return {k: round(v, 6) for k, v in build(d).items()}
q = r(20)
assert q == dict(D=20, CAD=20, ACB=40, ACD=140, B=40, BAC=100, BAD=120) and choices[correct_index] == q['BAD']
assert q['ACD'] + 20 + 20 == 180 == q['ACD'] + q['ACB']
assert q['B'] + q['D'] == 60 and 180 - 60 == 120 and 180 - 80 == q['BAC'] and q['BAC'] + q['CAD'] == 120
# traps
assert choices[2] == q['BAC'] and choices[0] == q['B'] + q['ACB']
assert [c + 60 for c in choices] == [140, 150, 160, 170, 180]     # quick test: only 120 passes; 90 -> 150, 110 -> 170 (10 short)
# variant
v = r(32)
assert (v['CAD'], v['ACB'], v['B'], v['BAC'], v['BAD']) == (32, 64, 64, 52, 84) and v['B'] + 32 == 96 and 52 + 32 == 84
# drawn figure (off scale): a true picture for D = 24
f = r(24)
assert f['BAD'] == 108 and min(choices, key=lambda c: abs(c - f['BAD'])) == 110
A, B, C, D = 472.3+402.7j, 204.6+700j, 740+700j, 1140+700j        # the brief's pixels
assert max(abs(abs(p - q) - 400) for p, q in ((A, B), (A, C), (C, D))) < 0.2 and abs(ang(A, B, D) - 108) < 0.05
print('verified: 120 (E), variant 84')
