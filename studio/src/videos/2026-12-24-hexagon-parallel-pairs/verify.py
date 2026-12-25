import json, math, pathlib, re, sys
"""Hexagon with opposite sides parallel, A = 104, B = 138; x = angle F. Answer 118 (choice C)."""
CHOICES, CI = [104, 112, 118, 120, 138], 2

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

def hexagon(a, b, l):
    """walk the sides with exterior turns; opposite sides point opposite ways; two side lengths per direction are free as long as it closes"""
    h = [0, 180 - b, (180 - b) + (180 - (360 - a - b))]
    P = [(0.0, 0.0)]
    for i in range(6):
        t = math.radians(h[i % 3] + (180 if i >= 3 else 0))
        P.append((P[-1][0] + l[i]*math.cos(t), P[-1][1] + l[i]*math.sin(t)))
    return P
def solve(known):
    """brute force over angle A, B in whole degrees: build the hexagon, MEASURE all six angles, keep those matching `known`"""
    out = set()
    for a in range(20, 179):
        for b in range(max(20, 181 - a), 179):
            H = hexagon(a, b, [3, 2, 2.5, 3, 2, 2.5])
            assert math.dist(H[0], H[6]) < 1e-9
            m = dict(zip('ABCDEF', (ang(H[i-1] if i else H[5], H[i], H[i+1]) for i in range(6))))
            assert near(m['A'], m['D']) and near(m['B'], m['E']) and near(m['C'], m['F'])   # opposite angles match
            assert near(sum(m.values()), 720)
            if all(near(m[k], v) for k, v in known.items()): out.add(tuple(whole(m[k]) for k in 'ABCDEF'))
    assert len(out) == 1, out
    return dict(zip('ABCDEF', out.pop()))
q = solve({'A': 104, 'B': 138}); X = q['F']
assert X == CHOICES[CI] == 118
# opposite sides need not be equal: slide side DE inward, parallel to itself, and measure again
def uneven():
    H = hexagon(104, 138, [3, 2, 2.5, 3, 2, 2.5])[:6]
    A, B, C, D, E, F_ = H
    D2 = (C[0] + .7*(D[0]-C[0]), C[1] + .7*(D[1]-C[1]))
    ux, uy = E[0]-D[0], E[1]-D[1]; vx, vy = F_[0]-E[0], F_[1]-E[1]
    det = ux*(-vy) + vx*uy; rx, ry = E[0]-D2[0], E[1]-D2[1]
    s = (rx*(-vy) + vx*ry)/det
    return [A, B, C, D2, (D2[0]+s*ux, D2[1]+s*uy), F_]
U = uneven(); assert abs(math.dist(U[0], U[1]) - math.dist(U[3], U[4])) > .1
assert near(ang(U[4], U[5], U[0]), 118) and near(ang(U[2], U[3], U[4]), 104)
v = solve({'C': 98, 'D': 115}); VX = v['B']; assert VX == 147
tri = 4*180; assert tri == sum(q.values())
tA, tB, tF = 180 - q['A'], 180 - q['B'], 180 - X; assert tA + tB + tF == 180
# traps
assert CHOICES[0] == q['A'] == q['D'] and CHOICES[4] == q['B'] == q['E'] and CHOICES[3] == tri/6 and CHOICES[1] < X
check_script({
 'question:3': [q['A'], q['B']], 'sol1-flip:4': [q['D']], 'sol1-flip:5': [q['E']], 'sol1-total:1': [4, 180], 'sol1-total:2': [4, 180, tri, 6],
 'sol1-total:3': [6, 3, tri/2], 'sol1-total:4': [q['A'], q['B'], tri/2], 'sol1-total:5': [2, q['A']+q['B'], tri/2], 'sol1-total:6': [X],
 'sol2:1': [180], 'sol2:2': [180, q['A'], tA], 'sol2:3': [180, q['B'], tB], 'sol2:5': [3, tA+tB+tF], 'sol2:6': [tA, tB, tA+tB, 180-tA-tB],
 'sol2:7': [180, tF, 180-tF], 'traps:0': [CHOICES[0]], 'traps:1': [CHOICES[4]], 'traps:2': [tri/6, tri, 6],
 'traps:4': [CHOICES[1], 6, 2*(q['A']+q['B']+CHOICES[1]), tri],
 'variant:1': [v['C'], v['D']], 'variant-answer:0': [3, v['B']+v['C']+v['D']], 'variant-answer:1': [v['C'], v['D'], v['C']+v['D']],
 'variant-answer:2': [VX], 'recap:1': [3, tri/2]})
# figures (stage px in brief.md)
F1 = {'A': (285, 712), 'B': (655, 712), 'C': (900, 547), 'D': (775, 238), 'E': (405, 238), 'F': (160, 403)}
F2 = {'A': (239, 729), 'B': (688, 729), 'C': (900, 538), 'D': (821, 221), 'E': (372, 221), 'F': (160, 412)}
F3 = {'A': (322, 719), 'B': (700, 719), 'C': (900, 512), 'D': (738, 231), 'E': (360, 231), 'F': (160, 438)}
F4 = {'A': (297, 701), 'B': (658, 701), 'C': (900, 544), 'D': (763, 249), 'E': (402, 249), 'F': (160, 406)}
def corner(F, k): i = 'ABCDEF'.index(k); return ang(F['ABCDEF'[i-1]], F[k], F['ABCDEF'[(i+1) % 6]])
assert nearest(corner(F1, 'F')) != X and nearest(corner(F1, 'C')) != X
assert all(near(corner(F2, k), q[k], .4) and near(corner(F4, k), v[k], .4) for k in 'ABCDEF')
assert abs(corner(F3, 'B') - VX) > 10
# the brief must quote THIS question's choices
brief = (HERE / 'brief.md').read_text(); row = re.search(r'^Choices: (.*)$', brief, re.M).group(1)
assert [int(v) for v in re.findall(r'\\\((\d+)\\\)', row)] == CHOICES and 'In hexagon' in brief
print('OK answer', X, 'variant', VX, 'drawn F1', round(corner(F1, 'F')), 'F3', round(corner(F3, 'B')))
