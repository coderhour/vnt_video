"""Checks every number used in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isqrt, sqrt, isclose
from pathlib import Path

HERE = Path(__file__).resolve().parent


def squares(a, b, c):
    """a, b, c = PA^2, PB^2, PC^2. Returns {K: (2tx, 2ty)} for every real square (no inside check).
    2tx = K-(b-a), 2ty = K-(c-b), (2tx)^2 + (2ty)^2 = 4aK."""
    p, q = b - a, c - b
    B, C = -(2 * p + 2 * q + 4 * a), p * p + q * q          # 2K^2 + BK + C = 0
    d = B * B - 8 * C
    r = isqrt(d)
    assert r * r == d
    return {K: (K - p, K - q) for K in (F(-B - r, 4), F(-B + r, 4))}


def check_point(K, u, v, a, b, c):
    t = sqrt(K); x, y = float(u) / (2 * t), float(v) / (2 * t)
    assert isclose(x*x + y*y, a) and isclose((t-x)**2 + y*y, b) and isclose((t-x)**2 + (t-y)**2, c)
    return 0 < x < t and 0 < y < t


def inside(a, b, c):
    return [K for K, (u, v) in squares(a, b, c).items() if check_point(K, u, v, a, b, c)]


# Main question
assert set(squares(5, 20, 25)) == {5, 25} and inside(5, 20, 25) == [25]
assert squares(5, 20, 25)[F(5)] == (-10, 0)                  # area 5: x = -sqrt5, y = 0 (outside)
# Independent brute force: sweep P on the PA circle; for each direction solve side from PB, test PC.
import math
hits, prev, N = [], None, 200000
for i in range(1, N):                                        # inside => angle strictly in (0, 90)
    th = math.pi / 2 * i / N
    x, y = sqrt(5) * math.cos(th), sqrt(5) * math.sin(th)
    t = x + sqrt(20 - y * y)
    g = (t - x)**2 + (t - y)**2 - 25
    if prev is not None and prev * g <= 0 and 0 < x < t and 0 < y < t:
        hits.append(t * t)
    prev = g
assert len(hits) == 1 and abs(hits[0] - 25) < 1e-3, hits

for K in range(-50, 51):                                     # algebra rows
    assert (K-15)**2 + (K-5)**2 - 20*K == 2*K*K - 60*K + 250 == 2*(K-5)*(K-25)
    assert (K-8)**2 + K*K - 20*K == 2*K*K - 36*K + 64 == 2*(K-2)*(K-16)

# Whole-number legs: only one way for 5, 20 and 13 (positive legs), shared leg forced
legs = lambda n: [(i, j) for i in range(1, 9) for j in range(i, 9) if i*i + j*j == n]
assert legs(5) == [(1, 2)] and legs(20) == [(2, 4)] and legs(13) == [(2, 3)]
assert 4**2 + (5-2)**2 == 25

# Traps
assert 5 + 25 == 30 and (35-15)**2 + (35-5)**2 == 1300 and 20*35 == 700
assert (0-1)*(5-1) + (0-2)*(0-2) == 0                        # PA . PB = 0: right angle at P

# Variant
assert set(squares(5, 13, 13)) == {2, 16} and inside(5, 13, 13) == [16]
assert squares(5, 13, 13)[F(2)] == (-6, 2)
assert (1+4, 9+4, 9+(4-2)**2) == (5, 13, 13)                 # P = (1,2), t = 4

# Bank and script
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json')
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c2-014' and 'choices' in o: return o
            o = list(o.values())
        return next((r for v in o if (r := find(v))), None) if isinstance(o, list) else None
    q = find(json.loads(bank.read_text()))
    assert '25' in q['choices'][q['correct_index']]
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
print('all checks pass;', len(lines), 'lines; longest', max(map(len, lines)))
