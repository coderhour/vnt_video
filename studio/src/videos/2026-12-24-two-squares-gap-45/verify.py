"""Two whole-number squares whose areas differ by 45 (number theory c1-990)."""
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
def small(d): return [s for s in range(1, d) for b in range(s + 1, d + 1) if b*b - s*s == d]
def pairs(n): return [(a, n//a) for a in range(1, n + 1) if n % a == 0 and a*a <= n]
S = small(45); choices = [1, 2, 3, 4, 6]
assert S == [2, 6, 22] and len(S) == choices[2]
assert pairs(45) == [(1, 45), (3, 15), (5, 9)]
has('sol1-pairs', ', '.join(f'{a} and {b}' for a, b in pairs(45)))
assert all(45 % a for a in (2, 4, 6)) and 45/7 < 7 and 45/6 > 6
H = [(b - a)//2 for a, b in pairs(45)]
assert H == [22, 6, 2]; has('sol1-answer', '22, 6, or 2')
assert [b - a for a, b in pairs(45)] == [44, 12, 4]
assert 7*7 - 2*2 == 49 - 4 == 45 and 23*23 - 22*22 == 45
# solution 2: gap g -> 2 strips g*s and a corner g*g
g_ok = {}
for g in range(1, 7):
    rest = 45 - g*g
    if g % 2 == 0: assert rest % 2 == 1            # even pieces never total 45
    else:
        assert rest % 2 == 0 and (rest//2) % g == 0; g_ok[g] = (g*g, rest, rest//2, rest//2//g)
assert g_ok == {1: (1, 44, 22, 22), 3: (9, 36, 18, 6), 5: (25, 20, 10, 2)} and 7*7 == 49 > 45
for g, (c, r, h, s) in g_ok.items(): has('sol2', f'the corner is {c}', f'leaves {r}', str(h), f's is {s}')
# traps
fac = [a for a in range(1, 46) if 45 % a == 0]
assert len(fac) == 6 and len(pairs(45)) == 3                       # D
assert len([p for p in pairs(45) if p[0] != 1]) == 2               # B
assert len([(a, 45//a) for a in fac]) == 6                         # E
# variant 105
assert pairs(105) == [(1, 105), (3, 35), (5, 21), (7, 15)]
assert 3*5*7 == 105
VH = [(b - a)//2 for a, b in pairs(105)]
assert VH == [52, 16, 8, 4] and sorted(VH) == small(105) and len(VH) == 4
has('variant-answer', ', '.join(f'{a} and {b}' for a, b in pairs(105)), '52, 16, 8, or 4')
# off-scale figure before the pause: small side / big side = 0.80, no real pair
assert all(abs(s/(45 + s*s)**.5 - .8) > .1 for s in S)
print('OK: answer 3 (choice C), variant 4')
