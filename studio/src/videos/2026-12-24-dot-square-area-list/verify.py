"""Different areas of squares with corners on a 5 by 5 dot grid (geometry c1-397)."""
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
def areas(n):   # brute force over every corner and side vector
    A = set(); D = range(n)
    for x in D:
        for y in D:
            for a in range(-n, n + 1):
                for b in range(-n, n + 1):
                    if (a, b) != (0, 0) and all(p in D and q in D for p, q in ((x+a, y+b), (x+a-b, y+b+a), (x-b, y+a))): A.add(a*a + b*b)
    return sorted(A)
A = areas(5); choices = [4, 6, 7, 8, 10]
assert A == [1, 2, 4, 5, 8, 9, 10, 16] and len(A) == choices[3]
straight = [k*k for k in range(1, 5)]; assert straight == [1, 4, 9, 16]
tilt = {(a, b): a*a + b*b for a in range(1, 5) for b in range(1, a + 1) if a + b <= 4}
assert tilt == {(1, 1): 2, (2, 1): 5, (3, 1): 10, (2, 2): 8}
for (a, b), v in tilt.items():
    has('sol1-area', f'{a} across, {b} up: {a*a} plus {b*b} is {v}')
    assert (a + b)**2 - 2*a*b == v
has('sol1-flat', '1, 4, 9, and 16')
assert sorted(straight + list(tilt.values())) == A and not set(straight) & set(tilt.values())
box = {k: sorted({k*k - 2*a*(k - a) for a in range(k)}) for k in range(1, 5)}
assert box == {1: [1], 2: [2, 4], 3: [5, 9], 4: [8, 10, 16]} and sum(map(len, box.values())) == 8
assert [len(box[k]) for k in box] == [1, 2, 2, 3]
assert [(k*k, 2*a*b, k*k - 2*a*b) for k, a, b in ((2, 1, 1), (3, 1, 2), (4, 1, 3), (4, 2, 2))] == [(4, 2, 2), (9, 4, 5), (16, 6, 10), (16, 8, 8)]
# traps
assert len(tilt) == len(straight) == 4                                              # A
assert len(set(straight) | {2*a*a for a in range(1, 3)}) == 6 and set(A) - set(straight) - {2, 8} == {5, 10}   # B
assert len(set(A) - {tilt[3, 1]}) == 7                                              # C
assert len([(a, b) for a in range(1, 5) for b in range(0, 5 - a)]) == 10            # E: mirror twins apart
# variant 6 by 6
V = areas(6); assert sorted(set(V) - set(A)) == [13, 17, 25] and set(A) <= set(V) and len(V) == 11
has('variant-answer', 'gives 25', '16 plus 1 is 17', '9 plus 4 is 13')
print('OK: answer 8 (choice D), variant 11')
