"""Whole-number right triangles with a leg of 12 (mixed c1-760)."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../../../../.claude/skills/math-explainer/scripts'))
import tts
N = json.load(open(HERE + '/narration.json'))
CAP = {}   # scene id -> digit captions joined, to compare with computed lists
for s in N['scenes']:
    CAP[s['id']] = ' '.join(N['captions'].get(t) or tts.caption(t, True) for t in s['lines'])
def has(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
from math import isqrt
def tris(k):   # b, c with k^2 + b^2 = c^2; c - b >= 1 gives c + b <= k^2
    return [(b, isqrt(k*k + b*b)) for b in range(1, k*k) if isqrt(k*k + b*b)**2 == k*k + b*b]
T = tris(12); choices = [2, 3, 4, 5, 6]
assert T == [(5, 13), (9, 15), (16, 20), (35, 37)] and len(T) == choices[2]
def pairs(n): return [(d, n//d) for d in range(1, isqrt(n) + 1) if n % d == 0]
ev = [p for p in pairs(144) if p[0] % 2 == p[1] % 2 == 0 and p[0] < p[1]]
assert ev == [(2, 72), (4, 36), (6, 24), (8, 18)]
has('sol1-list', ', '.join(f'{a} and {b}' for a, b in ev))
cb = [((a + b)//2, (b - a)//2) for a, b in ev]
assert cb == [(37, 35), (20, 16), (15, 9), (13, 5)] and sorted((b, c) for c, b in cb) == T
has('sol1-build', 'is 37, and b is 35', '20 and 16', '15 and 9', '13 and 5')
assert 144 % 10 and [p for p in pairs(144) if p not in ev] == [(1, 144), (3, 48), (9, 16), (12, 12)]
for p in ((1, 144), (3, 48), (9, 16)): assert p[0] % 2 == 1 and p[1] % 2 == 0 and sum(p) % 2 == 1
# solution 2: runs of consecutive odd numbers that total 144
runs = {}
for n in range(1, 145):
    for f in range(1, 145, 2):
        if sum(range(f, f + 2*n, 2)) == 144: runs[n] = (f, f + 2*n - 2)
assert runs == {2: (71, 73), 4: (33, 39), 6: (19, 29), 8: (11, 25), 12: (1, 23)}
assert 144/2 == 72 and 144/4 == 36
assert 144/6 == 24 == (19 + 29)/2 and 144/8 == 18 == (11 + 25)/2   # avg labels in sol2
has('sol2', 'average 72: 71 and 73', 'average 36', '33 to 39', '19 to 29', '11 to 25', '1 to 23')
assert sorted(((f - 1)//2, (l + 1)//2) for n, (f, l) in runs.items() if f > 1) == T
assert ((71 - 1)//2, (73 + 1)//2) == (35, 37)
assert [i*i for i in range(5)] == [0, 1, 4, 9, 16]
assert all(sum(range(f, f + 20, 2)) % 10 == 0 for f in range(1, 99, 2)) and sum(range(1, 26, 2)) > 144
# traps
assert len([t for t in T if 12 < t[0]]) == 2                       # A: 12 the shortest side
assert len([t for t in T if t[0] != 35]) == 3                      # B
assert len(ev + [(12, 12)]) == 5 and (12 - 12)//2 == 0             # D
# variant: 16
V = tris(16); evv = [p for p in pairs(256) if p[0] % 2 == p[1] % 2 == 0 and p[0] < p[1]]
assert evv == [(2, 128), (4, 64), (8, 32)] and len(V) == len(evv) == 3 and V == [(12, 20), (30, 34), (63, 65)]
assert [p for p in pairs(256) if p not in evv] == [(1, 256), (16, 16)] and (1 + 256) % 2 == 1
assert all((a + b, b - a) == (2*c, 2*x) for (a, b), (c, x) in zip(ev, cb))
has('variant-answer', ', '.join(f'{a} and {b}' for a, b in evv))
# off-scale figure before the pause: legs 12 and "?" drawn 1 : 1.05
assert all(abs(b/12 - 1.05) > .25 and abs(12/b - 1.05) > .25 for b, _ in T)
assert all(abs(b/16 - 1.05) > .25 and abs(16/b - 1.05) > .25 for b, _ in V)   # variant figure is off-scale too
assert abs(400/380 - 1.05) < .01   # OFF_W : OFF_H in Composition.tsx
print('OK: answer 4 (choice C), variant 3')
