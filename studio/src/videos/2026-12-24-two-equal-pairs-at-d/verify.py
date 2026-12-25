import json, math, pathlib, re, sys
"""Triangle ABC, A = 64, BD = BE, CD = CF; x = angle EDF. Answer 58 (choice C)."""
CHOICES, CI = [32, 52, 58, 64, 116], 2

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

def fig(b, c, f):
    """BC = 1, D at distance f from B; None if E or F would leave its side"""
    a = 180 - b - c; r = math.radians; AB = math.sin(r(c))/math.sin(r(a)); AC = math.sin(r(b))/math.sin(r(a))
    if f > AB or 1 - f > AC: return None
    P = dict(B=(0., 0.), C=(1., 0.), D=(f, 0.), A=(AB*math.cos(r(b)), AB*math.sin(r(b))),
             E=(f*math.cos(r(b)), f*math.sin(r(b))), F=(1 - (1-f)*math.cos(r(c)), (1-f)*math.sin(r(c))))
    assert near(math.dist(P['B'], P['D']), math.dist(P['B'], P['E'])) and near(math.dist(P['C'], P['D']), math.dist(P['C'], P['F']))
    return lambda s: ang(P[s[0]], P[s[1]], P[s[2]])
def answer(a):
    """every whole-degree split of B + C and many spots for D: x must always be the same"""
    out = set()
    for b in range(10, 180 - a - 9):
        for k in range(5, 100, 5):
            g = fig(b, 180 - a - b, k/100)
            if g: assert near(g('BAC'), a, 1e-5); out.add(round(g('EDF'), 6))
    assert len(out) == 1, out
    return whole(out.pop())
A = 64; X = answer(A); assert X == CHOICES[CI] == 58
VX = answer(50); assert VX == 65
S = 180 - A
def beside(b, c, a):
    g = fig(b, c, .5); assert g and b + c == 180 - a
    assert near(g('BDE'), g('BED')) and near(g('CDF'), g('CFD')) and near(g('BDE') + g('EDF') + g('FDC'), 180)
    return whole(g('BDE')), whole(g('FDC'))
p1, p2, p3 = beside(60, 56, A), beside(70, 46, A), beside(70, 60, 50)
# traps
assert CHOICES[4] == S and CHOICES[3] == A and CHOICES[0] == A/2 and CHOICES[1] == 180 - A - A
assert [a for a in range(2, 179) if near((180 - a)/2, a)] == [60]                 # x = angle A only at 60
check_script({
 'question:1': [A], 'sol1-pick:0': [3, 180], 'sol1-pick:1': [180, A, S], 'sol1-pick:3': [60, S-60], 'sol1-pick:5': [180, 60, 120, p1[0]],
 'sol1-pick:6': [180, 56, 180-56, p1[1]], 'sol1-line:0': [3, 180], 'sol1-line:1': [*p1, sum(p1), 180, sum(p1)], 'sol1-line:2': [X],
 'sol1-again:0': [70, S-70], 'sol1-again:1': [*p2, sum(p2)], 'sol1-again:2': [180-sum(p2)],
 'sol2:0': [2, 6, 360], 'sol2:1': [S, 4, 360-S], 'sol2:3': [2, 360-S, (360-S)/2], 'sol2:4': [180-(360-S)/2, S], 'sol2:5': [S/2, S],
 'traps:0': [S], 'traps:1': [A, 60], 'traps:2': [A/2], 'traps:3': [180-2*A, A], 'traps:4': [2, sum(p1), 2*A],
 'variant:0': [50], 'variant-answer:0': [180, 50, 130], 'variant-answer:2': [VX], 'variant-answer:3': [70, 60, *p3, 180-sum(p3)]})
F1 = {'A': (465, 257), 'B': (160, 693), 'C': (900, 693), 'D': (530, 693), 'E': (372, 390), 'F': (638, 431)}
F2 = {'A': (501, 179), 'B': (160, 771), 'C': (900, 771), 'D': (508, 771), 'E': (334, 469), 'F': (681, 445)}
F2b = {'A': (363, 197), 'B': (160, 753), 'C': (900, 753), 'D': (508, 753), 'E': (279, 426), 'F': (628, 471)}
F3 = {'A': (351, 261), 'B': (160, 689), 'C': (900, 689), 'D': (508, 689), 'E': (301, 372), 'F': (591, 448)}
F4 = {'A': (465, 170), 'B': (243, 780), 'C': (817, 780), 'D': (513, 780), 'E': (335, 526), 'F': (665, 516)}
x = lambda F: ang(F['E'], F['D'], F['F'])
assert nearest(x(F1)) != X and near(x(F2), X, .5) and near(x(F2b), X, .5) and abs(x(F3) - VX) > 10 and near(x(F4), VX, .5)
print('OK answer', X, 'variant', VX, 'drawn F1', round(x(F1)), 'F3', round(x(F3)))
