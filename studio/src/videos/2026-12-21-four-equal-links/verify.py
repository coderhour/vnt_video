"""Verify amc_practice_amc8_geometry_template:c1-088 (answer 20, choice B) and every spoken number."""
import math

def P(x, y): return complex(x, y)
def ang(at, p, q):
    a = (p - at) / (q - at)
    return abs(math.degrees(math.atan2(a.imag, a.real)))

choices = [15, 20, 25, 30, 40]
correct_index = 1

# --- 1. Build the figure from the stick rule for a wedge b, measure angle ACB, scan b (brute force) ---
def build(b, s=1.0):
    r = math.radians(b)
    B = P(0, 0)
    E = P(s, 0)                                  # EB = s on ray BC
    D = P(2 * s * math.cos(r), 0) * 0 + 2 * s * math.cos(r) * complex(math.cos(r), math.sin(r))  # ED = s, D on ray BA
    # C on ray BC with DC = s, C beyond E
    # |C - D| = s, C = (c,0): c = Dx + sqrt(s^2 - Dy^2)
    c = D.real + math.sqrt(s * s - D.imag ** 2)
    C = P(c, 0)
    # A on ray BA beyond D with CA = s
    u = complex(math.cos(r), math.sin(r))
    # |t*u - C| = s -> t^2 - 2t(C.u) + c^2 - s^2 = 0, take larger root
    cu = C.real * u.real
    disc = cu * cu - (c * c - s * s)
    if disc < 0: return None
    t = cu + math.sqrt(disc)
    A = t * u
    return dict(A=A, B=B, C=C, D=D, E=E)

def check_lengths(f, s=1.0):
    A, B, C, D, E = (f[k] for k in "ABCDE")
    for L in (abs(E - B), abs(D - E), abs(C - D), abs(A - C)):
        assert abs(L - s) < 1e-9, L

sols = []
for k in range(1, 3000):
    b = k / 100
    f = build(b)
    if f is None: continue
    A, B, C, D, E = (f[k2] for k2 in "ABCDE")
    if abs(A - D) < 1e-9: continue
    check_lengths(f)
    if abs(ang(C, A, B) - 100) < 1e-6: sols.append(b)
assert sols == [20.0], sols
assert choices[correct_index] == 20
f = build(20)
A, B, C, D, E = (f[k] for k in "ABCDE")
# order on sides: E between B and C, D between B and A
assert 0 < E.real < C.real and 0 < abs(D) < abs(A)

# --- 2. Every angle the narration states (b = 20) ---
b = 20
assert round(ang(D, B, E), 6) == b                 # angle EDB = angle B (EB = ED)
assert round(ang(E, B, D), 6) == 180 - 2 * b == 140  # angle BED
assert round(ang(E, D, C), 6) == 2 * b == 40       # angle DEC = 180 - 140 (straight line B-E-C)
assert round(ang(C, D, E), 6) == 2 * b == 40       # angle DCE (DE = DC)
assert round(ang(D, E, C), 6) == 180 - 4 * b == 100  # angle EDC
assert round(ang(D, A, C), 6) == 3 * b == 60       # angle ADC = 180 - 20 - 100
assert round(ang(A, D, C), 6) == 3 * b == 60       # angle A (CA = CD)
assert round(ang(C, A, D), 6) == 180 - 6 * b == 60  # angle ACD -> triangle ACD equilateral
assert round(ang(C, A, B), 6) == 100
assert 180 - 20 - 100 == 60
assert 180 - 2 * 40 == 100
# Solution 1 equation as spoken: b + 3b + 100 = 180 -> 4b = 80 -> b = 20
assert 4 * b + 100 == 180 and 180 - 100 == 80 and 80 // 4 == 20
# Solution 2 (angle at C): ACD + DCE = (180 - 6b) + 2b = 180 - 4b
for bb in range(1, 30):
    assert (180 - 6 * bb) + 2 * bb == 180 - 4 * bb
# Test-a-choice table, angle C = 180 - 4b (as spoken)
table = {15: 120, 20: 100, 25: 80, 30: 60}
for bb, cval in table.items():
    assert 180 - 4 * bb == cval
    if bb < 30:
        ff = build(bb); assert ff and abs(ang(ff['C'], ff['A'], ff['B']) - cval) < 1e-6
# b = 30: angle ACD = 180 - 180 = 0, triangle ACD flattens (A lands on D)
assert 180 - 6 * 30 == 0 and 3 * 30 == 90
ff = build(30); assert ff is not None and abs(ff['A'] - ff['D']) < 1e-6
# b = 40: 4*40 = 160 -> angle C would be 20; stick chain fails (C=180-160) and 6b > 180
assert 180 - 4 * 40 == 20 and 6 * 40 > 180

# --- 3. Traps as spoken ---
# 40: angle DCE = 2b = 40 (bank note) -- the right number for the wrong angle
assert 2 * b == 40
# 25: "what you'd get if you set four b equal to one hundred": 100 / 4
assert 100 / 4 == 25
# 15: test gives angle C = 120, not 100.  30: triangle ACD flattens.
# --- 4. Variant: same chain, angle ACB = 116 -> 180 - 4b = 116 -> b = 16 ---
vs = []
for k in range(1, 3000):
    bb = k / 100
    ff = build(bb)
    if ff is None or abs(ff['A'] - ff['D']) < 1e-9: continue
    if abs(ang(ff['C'], ff['A'], ff['B']) - 116) < 1e-6: vs.append(bb)
assert vs == [16.0], vs
assert 180 - 116 == 64 and 64 / 4 == 16 and 16 not in choices
assert 16 + 3 * 16 + 116 == 180 and 4 * 16 == 64
assert 3 * 16 == 48 and 2 * 16 == 32 and 180 - 6 * 16 == 84 and 84 + 32 == 116

# --- 5. Off-scale drawn figure (brief coordinates, 900x520 box, y down) ---
fig = dict(B=(60, 460), C=(743.7, 460), A=(840.0, 221.5), D=(530.4, 316.2), E=(317.2, 460))  # true chain for b = 17
Fp = {k: P(x, -y) for k, (x, y) in fig.items()}
dB = ang(Fp['B'], Fp['A'], Fp['C'])
dC = ang(Fp['C'], Fp['A'], Fp['B'])
dA = ang(Fp['A'], Fp['B'], Fp['C'])
print("drawn angles B, C, A:", round(dB, 1), round(dC, 1), round(dA, 1))
nearest = min(choices, key=lambda c: abs(c - dB))
assert nearest != 20, nearest
assert abs(dC - 100) > 10  # drawn C is 112, not a ruler
# D on AB, E on BC
def on_seg(p, a, q):
    cr = ((q - a).conjugate() * (p - a)).imag
    t = ((p - a) / (q - a)).real
    return abs(cr) / abs(q - a) < 1.0 and 0 < t < 1
assert on_seg(Fp['D'], Fp['B'], Fp['A']) and on_seg(Fp['E'], Fp['B'], Fp['C'])
lens = dict(EB=abs(Fp['E'] - Fp['B']), ED=abs(Fp['D'] - Fp['E']), DC=abs(Fp['C'] - Fp['D']), CA=abs(Fp['A'] - Fp['C']))
print("drawn stick lengths:", {k: round(v) for k, v in lens.items()})
assert max(lens.values()) / min(lens.values()) < 1.25
all_angles = {
    'EDB': ang(Fp['D'], Fp['B'], Fp['E']), 'BED': ang(Fp['E'], Fp['B'], Fp['D']),
    'DEC': ang(Fp['E'], Fp['D'], Fp['C']), 'DCE': ang(Fp['C'], Fp['D'], Fp['E']),
    'EDC': ang(Fp['D'], Fp['E'], Fp['C']), 'ADC': ang(Fp['D'], Fp['A'], Fp['C']),
    'CAD': dA, 'ACD': ang(Fp['C'], Fp['A'], Fp['D'])}
print({k: round(v, 1) for k, v in all_angles.items()})
for k, v in all_angles.items():
    assert abs(v - 90) > 10, (k, v)          # no accidental right angle
print("ALL OK: answer 20 (choice B), variant 16")
