import json, math, pathlib, re, sys
"""Two rays at 18 deg, OA = AB = BC = CD; x = angle BCD. Answer 72 (choice C)."""
CHOICES, CI = [36, 54, 72, 90, 108], 2

# ---- shared helpers ----
HERE = pathlib.Path(__file__).resolve().parent
def ang(P, Q, R):
    a = abs(math.degrees(math.atan2(P[1]-Q[1], P[0]-Q[0]) - math.atan2(R[1]-Q[1], R[0]-Q[0]))) % 360
    return min(a, 360 - a)
def near(a, b, e=1e-6): return abs(a - b) < e
def whole(a):
    assert near(a, round(a)), a
    return round(a)
def nearest(v): return min(CHOICES, key=lambda c: abs(c - v))
def check_script(SAID):
    """Every number in every caption, in order, must be the computed list (lines with only small counts may be left out)."""
    n = json.load(open(HERE / 'narration.json'))
    sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
    import tts
    seen = set()
    for s in n['scenes']:
        for i, t in enumerate(s['lines']):
            k = f"{s['id']}:{i}"
            c = n['captions'].get(t) or tts.caption(t, True)
            got = [int(x) for x in re.findall(r'\d+', c.replace('AMC 8', ''))]
            if k in SAID:
                assert got == [whole(x) for x in SAID[k]], (k, got, SAID[k]); seen.add(k)
            else:
                assert all(x < 10 for x in got), ('unchecked line', k, got)
    assert seen == set(SAID), set(SAID) - seen

def chain(w, n):
    """each next point on the OTHER ray, distance 1 from the last, farther out than the earlier point on that ray"""
    t = math.radians(w); rays = [(1.0, 0.0), (math.cos(t), math.sin(t))]; P = [(0.0, 0.0), (1.0, 0.0)]
    for k in range(2, n + 1):
        u = rays[(k + 1) % 2]; b = u[0]*P[-1][0] + u[1]*P[-1][1]
        r = b + math.sqrt(b*b - (P[-1][0]**2 + P[-1][1]**2 - 1)); assert r > math.hypot(*P[-2]) + 1e-9
        P.append((r*u[0], r*u[1]))
    return dict(zip('OABCD', P))
def measure(w):
    p = chain(w, 4); assert all(near(math.dist(p[a], p[b]), 1) for a, b in ('OA', 'AB', 'BC', 'CD'))
    return lambda s: whole(ang(p[s[0]], p[s[1]], p[s[2]]))
m = measure(18); X = m('BCD'); assert X == CHOICES[CI] == 72
g = measure(25); VX = g('BCD'); assert VX == 30
for w in range(5, 30):                                   # recap: each landing angle is one wedge angle more
    k = measure(w); assert (k('OBA'), k('OCB'), k('ODC')) == (w, 2*w, 3*w)
b, c, d = m('OBA'), m('BCA'), m('CDB')
assert b == m('AOB') == 18 and c == m('BAC') and d == m('CBD')
assert m('OBA') + m('ABC') + m('CBD') == 180 and m('OAB') + m('BAC') == 180
assert m('BAC') == m('AOB') + m('OBA') and m('CBD') == m('BOC') + m('OCB')    # outside angles
# traps in order of the choices
assert CHOICES[0] == m('BCA') and CHOICES[1] == d and CHOICES[3] == c + d and CHOICES[4] == 2*d
check_script({
 'question:1': [2, 18], 'sol1-first:2': [18], 'sol1-first:3': [180], 'sol1-first:4': [180, 18, 18, m('OAB')], 'sol1-first:5': [180, m('OAB'), m('BAC')],
 'sol1-second:0': [m('BCA')], 'sol1-second:1': [180, c, c, m('ABC')], 'sol1-third:1': [3, b, m('ABC')],
 'sol1-third:2': [b, m('ABC'), b+m('ABC'), 180, m('CBD')], 'sol1-third:3': [d], 'sol1-third:4': [180, d, d], 'sol1-third:5': [X],
 'sol2-fact:2': [180, 2], 'sol2-chain:0': [18, m('BAC')], 'sol2-chain:1': [c], 'sol2-chain:2': [18, c, 18+c], 'sol2-chain:3': [d],
 'sol2-chain:4': [m('OBA'), m('OCB'), m('ODC'), 18], 'sol2-chain:5': [d, d, 2*d, 180, X],
 'traps:0': [c], 'traps:1': [d], 'traps:2': [c+d, 2, c, d], 'traps:3': [2*d, d, 180],
 'variant:0': [4, 25], 'variant-answer:0': [g('OBA'), g('OCB'), g('ODC')], 'variant-answer:1': [2, g('CDB'), g('CDB')+g('CBD')],
 'variant-answer:2': [180, g('CDB')+g('CBD')], 'variant-answer:3': [VX]})
F1 = {'O': (160, 581), 'A': (396, 581), 'B': (596, 456), 'C': (797, 581), 'D': (900, 369)}
F2 = {'O': (160, 595), 'A': (413, 595), 'B': (617, 447), 'C': (822, 595), 'D': (900, 355)}
F3 = {'O': (160, 610), 'A': (433, 610), 'B': (643, 434), 'C': (853, 610), 'D': (900, 340)}
F4 = {'O': (160, 634), 'A': (484, 634), 'B': (692, 386), 'C': (900, 634), 'D': (844, 316)}
a = lambda F: ang(F['B'], F['C'], F['D'])
assert nearest(a(F1)) != X and near(a(F2), X, .6) and abs(a(F3) - VX) > 10 and near(a(F4), VX, .6)
print('OK answer', X, 'variant', VX, 'drawn F1', round(a(F1)), 'F3', round(a(F3)))
