"""Verify amc_practice_amc8_geometry_template:c1-078 (answer 70, choice E) from coordinates."""
import cmath, math
choices = [40, 50, 55, 60, 70]; correct_index = 4
def ang(v, p, q): return abs(math.degrees(cmath.phase((p - v) / (q - v))))
def build(a, b):
    """P = 0 is equally far from A, B, C. PAB = a, PBC = b (AB horizontal)."""
    r = lambda t: cmath.exp(1j * math.radians(t))
    B = r(-a); A = r(180 + a); C = r(-a + 180 - 2 * b); P = 0j
    g = dict(PAB=ang(A, P, B), PBA=ang(B, P, A), PBC=ang(B, P, C), PCB=ang(C, P, B), PCA=ang(C, P, A), PAC=ang(A, P, C),
             A=ang(A, B, C), B=ang(B, A, C), C=ang(C, A, B))
    side = lambda p, q: ((q - p).conjugate() * (P - p)).imag
    assert side(A, B) > 0 and side(B, C) > 0 and side(C, A) > 0            # P is inside
    return {k: round(v, 6) for k, v in g.items()}
g = build(20, 30)
assert g == dict(PAB=20, PBA=20, PBC=30, PCB=30, PCA=40, PAC=40, A=60, B=50, C=70) and g['C'] == choices[correct_index]
assert 2 * 20 + 2 * 30 == 100 and (180 - 100) / 2 == 40 and 20 + 30 + 40 == 90 == 180 / 2 and 90 - 20 == 70
# the 30 never mattered: C stays 70 for any PBC that keeps P inside
assert all(build(20, b)['C'] == 70 for b in range(1, 70))
# recap: P must stay inside. A center outside the triangle (arcs 100 + 60 < 180) breaks the ninety rule
_r = lambda t: cmath.exp(1j * math.radians(t)); _A, _B, _C = _r(0), _r(100), _r(160)
assert abs(ang(_A, 0j, _B) + ang(_B, 0j, _C) + ang(_C, 0j, _A) - 90) > 1
# traps
assert choices[0] == g['PCA'] and choices[1] == g['B'] == 20 + 30 and choices[3] == g['A'] == 20 + 40
e = build(30, 30); assert set(e.values()) == {30, 60} and [e['A'], e['B'], e['C']] == [60] * 3
assert choices[2] + 20 == 75 and [c for c in choices if c + 20 == 90] == [70]
# variant
v = build(27, 22)
assert v['PCA'] == 41 and v['C'] == 63 == 22 + 41 == 90 - 27 and 63 not in choices
# drawn figure (off scale): PAB drawn 26, PBC drawn 38
d = build(26, 38); assert d['C'] == 64 and min(choices, key=lambda c: abs(c - d['C'])) == 60
P = 700+540j; A, B, C = 430.4+671.5j, 969.6+671.5j, 762.4+246.6j
assert max(abs(abs(z - P) - 300) for z in (A, B, C)) < .1 and abs(ang(A, P, B) - 26) < .05 and abs(ang(B, P, C) - 38) < .05
print('verified: 70 (E), variant 63')
