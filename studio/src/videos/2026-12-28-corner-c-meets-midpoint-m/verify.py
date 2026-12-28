"""Verify amc_practice_amc10_geometry_template:c1-106 (fold corner C of a 24-square onto M, the midpoint of AB).
Coordinates: A(0,0) B(s,0) C(s,s) D(0,s), y up. The fold is a real reflection, in exact fractions."""
from fractions import Fraction as F
from pathlib import Path
import json, math

def reflect(P, a, b, c):  # reflect P across the line a x + b y = c
    d = (a * P[0] + b * P[1] - c) / (a * a + b * b)
    return (P[0] - 2 * a * d, P[1] - 2 * b * d)

def d2(P, Q): return (P[0] - Q[0]) ** 2 + (P[1] - Q[1]) ** 2

def rt(q):  # exact square root of a fraction
    r = F(math.isqrt(q.numerator), math.isqrt(q.denominator))
    assert r * r == q
    return r

def fold(s, am):
    s, am = F(s), F(am)
    M, B, C, D = (am, F(0)), (s, F(0)), (s, s), (F(0), s)
    a, b = C[0] - M[0], C[1] - M[1]                       # crease = perpendicular bisector of CM
    c = (d2(C, (0, 0)) - d2(M, (0, 0))) / 2
    E, Fp, Dp = (s, (c - a * s) / b), (F(0), c / b), reflect(D, a, b, c)
    assert reflect(C, a, b, c) == M
    G = (F(0), M[1] + M[0] / (M[0] - Dp[0]) * Dp[1])       # line M D' meets x = 0
    assert 0 < E[1] < s and 0 < Fp[1] < s and 0 < G[1] < s and Dp[0] < 0   # all on the sides; the tip sticks out
    return dict(M=M, B=B, C=C, D=D, E=E, F=Fp, Dp=Dp, G=G)

# --- main ---
r = fold(24, 12); M, B, C, D, E, Fp, Dp, G = (r[k] for k in 'M B C D E F Dp G'.split())
BE, EM, BM, AM, AG, MG = E[1], rt(d2(E, M)), F(12), F(12), G[1], rt(d2(M, G))
assert EM == rt(d2(E, C)) == 24 - BE == 15 and BE == 9
assert 12 ** 2 == 144 and 24 ** 2 == 576 and 576 - 144 == 432 and 2 * 24 == 48 and 48 * 9 == 432
assert BE + BM + EM == 36
assert (E[0] - M[0]) * (Dp[0] - M[0]) + (E[1] - M[1]) * (Dp[1] - M[1]) == 0   # square corner at M
assert AM / BE == F(4, 3) == AG / BM == MG / EM                                # same shape, AM matches BE
assert (AM, AG, MG) == (12, 16, 20) and 36 * F(4, 3) == AM + AG + MG == 48
# solution 2: circle round C, radius 24, touches M D' at T
u = ((G[0] - M[0]) / MG, (G[1] - M[1]) / MG)
k = (C[0] - M[0]) * u[0] + (C[1] - M[1]) * u[1]
T = (M[0] + k * u[0], M[1] + k * u[1])
assert d2(C, T) == 24 ** 2 == d2(C, B) == d2(C, D) and k == BM == 12 and rt(d2(G, T)) == rt(d2(G, D)) == 8 and 0 < k < MG
assert T == (F(24, 5), F(48, 5))
# "whenever a square's corner folds onto a far side, that perimeter is twice the side"
for s in (5, 12, 18, 24):
    for i in range(1, 40):
        m = s * i / 40; g = s - m; e = (s * s - g * g) / (2 * s); sc = m / e
        assert abs(sc * (e + g + (s - e)) - 2 * s) < 1e-9
# --- choices ---
choices = [36, 40, 44, 48, 54]; assert choices[3] == AM + AG + MG
assert BE + BM + EM == choices[0] == 4 * BE and 4 * AM == 48
assert (4 * 10, 4 * 11, 4 * F(27, 2)) == (40, 44, 54)
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get('id') == 'c1-106': yield x
            for v in x.values(): yield from find(v)
        elif isinstance(x, list):
            for v in x: yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q['choices'] == [f'\\({c}\\)' for c in choices] and q['correct_index'] == 3
# --- variant: side 18, AM = 12, find AG ---
v = fold(18, 12); vBE, vEM = v['E'][1], rt(d2(v['E'], v['M'])); vAG, vMG = v['G'][1], rt(d2(v['M'], v['G']))
assert 18 - 12 == 6 and 18 ** 2 == 324 and 324 - 36 == 288 == 36 * 8 and 2 * 18 == 36
assert (vBE, vEM) == (8, 10) and 12 / vBE == F(3, 2) and vAG == 6 * F(3, 2) == 9 and vMG == 10 * F(3, 2) == 15
assert 12 + vAG + vMG == 36 == 2 * 18
# --- pre-pause figures, drawn off scale on purpose (M is where the question says; only the fold's tilt is off) ---
def drawn(s, am, deg):
    t = math.radians(deg)
    x, y = am - s * math.sin(t), s * math.cos(t)
    p = dict(E=(s, (s - am) * math.tan(t)), G=(0, am / math.tan(t)), Dp=(x, y), F=(0, y - x * math.tan(t)))
    return p, am + am / math.tan(t) + am / math.sin(t)
p, per = drawn(24, 12, 42); assert abs(per - 48) > 4 and p['F'][1] < 24
print('main pre  ', {k: tuple(round(z, 2) for z in w) for k, w in p.items()}, 'perimeter', round(per, 2))
print('main exact', {k: tuple(float(z) for z in w) for k, w in r.items()}, 'T', tuple(map(float, T)))
p, _ = drawn(18, 12, 48); assert p['G'][1] - 9 > 1.5 and p['F'][1] < 18
print('var pre   ', {k: tuple(round(z, 2) for z in w) for k, w in p.items()})
print('var exact ', {k: tuple(float(z) for z in w) for k, w in v.items()})
# --- script limits ---
n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58
print(len(lines), 'lines; all checks pass: answer 48 (index 3), variant AG = 9')
