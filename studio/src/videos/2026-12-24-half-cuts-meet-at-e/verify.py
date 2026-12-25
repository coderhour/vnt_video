import json, math, pathlib, re, sys
"""Trapezoid AB || DC, A = 110, B = 64, DE and CE bisect angles D and C, E on AB; x = angle DEC. Answer 87 (choice C)."""
CHOICES, CI = [64, 70, 87, 90, 93], 2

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

def build(a, b):
    """height 1. D fixed by A; E = where the bisector of angle D meets AB; C = the point on the top line whose bisector also goes through E (bisection)"""
    A = (0.0, 0.0); D = (1/math.tan(math.radians(a)), 1.0)
    half = math.radians(ang(A, D, (99, 1.0)) / 2)          # half of angle ADC
    E = (D[0] + 1/math.tan(half), 0.0)
    f = lambda c: ang(E, (c, 1.0), (D[0] - 99, 1.0)) - ang((c + 1/math.tan(math.radians(b)), 0.0), (c, 1.0), E)
    lo, hi = D[0] + 1e-6, E[0] + 50
    # f = (angle DCE) - (angle ECB): bisection on its sign
    s = f(lo) > 0
    for _ in range(200):
        mid = (lo + hi)/2
        if (f(mid) > 0) == s: lo = mid
        else: hi = mid
    C = (lo, 1.0); B = (lo + 1/math.tan(math.radians(b)), 0.0)
    P = dict(A=A, B=B, C=C, D=D, E=E); assert A[0] < E[0] < B[0]
    g = lambda s: ang(P[s[0]], P[s[1]], P[s[2]])
    assert near(g('DAB'), a) and near(g('ABC'), b) and near(g('ADE'), g('EDC')) and near(g('DCE'), g('ECB'))
    return lambda s: whole(2*g(s))/2
m = build(110, 64); X = m('DEC'); assert X == CHOICES[CI] == 87
g = build(124, 76); VX = g('DEC'); assert VX == 100
for a in range(80, 130, 7):
    for b in range(50, 90, 7): assert near(build(a, b)('DEC'), a/2 + b/2)       # shortcut
D, C = m('ADC'), m('BCD'); hD, hC = m('EDC'), m('DCE')
assert m('DAB') + D == 180 == m('ABC') + C and hD == D/2 and hC == C/2
# traps
assert CHOICES[1] == D and CHOICES[4] == hD + hC and CHOICES[0] == m('ABC') and CHOICES[3] == 180 - 180/2
check_script({
 'question:3': [110, 64], 'sol1-corners:2': [2, 180], 'sol1-corners:3': [180, 110, D], 'sol1-corners:4': [180, 64, C],
 'sol1-halves:0': [D, hD, C, hC], 'sol1-halves:1': [hD, hC], 'sol1-halves:2': [hD+hC, 3, 180], 'sol1-halves:3': [180, hD+hC], 'sol1-halves:4': [X],
 'sol2:1': [2, 180, 4, 110+64+C+D], 'sol2:2': [4, (110+64+C+D)/2], 'sol2:3': [X+hC+hD], 'sol2:5': [110, 55, 64, 64/2], 'sol2:6': [110/2, 64/2, X],
 'traps:0': [D], 'traps:1': [hD+hC, 2], 'traps:2': [64], 'traps:3': [90, 180], 'traps:4': [180/2, 180 - 180/2], 'traps:5': [C+D, 180],
 'variant:0': [124, 76], 'variant-answer:0': [124, 124/2, 76, 76/2], 'variant-answer:1': [62, 38], 'variant-answer:2': [VX],
 'variant-answer:3': [g('EDC'), g('DCE'), VX, g('EDC')+g('DCE')+VX]})
F1 = {'A': (204, 630), 'B': (900, 630), 'C': (675, 320), 'D': (160, 320), 'E': (517, 630)}
F2 = {'A': (266, 621), 'B': (900, 621), 'C': (758, 329), 'D': (160, 329), 'E': (576, 621)}
F3 = {'A': (238, 631), 'B': (900, 631), 'C': (761, 319), 'D': (160, 319), 'E': (559, 631)}
F4 = {'A': (331, 602), 'B': (900, 602), 'C': (837, 348), 'D': (160, 348), 'E': (638, 602)}
x = lambda F: ang(F['D'], F['E'], F['C'])
assert nearest(x(F1)) != X and near(x(F2), X, .5) and abs(x(F3) - VX) > 10 and near(x(F4), VX, .5)
# the brief must quote THIS question's choices
brief = (HERE / 'brief.md').read_text(); row = re.search(r'^Choices: (.*)$', brief, re.M).group(1)
assert [int(v) for v in re.findall(r'\\\((\d+)\\\)', row)] == CHOICES and 'In trapezoid' in brief
print('OK answer', X, 'variant', VX, 'drawn F1', round(x(F1)), 'F3', round(x(F3)))
