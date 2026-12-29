"""c1-391: 30-tooth gear on a 42-tooth gear; how many large teeth does one painted tooth touch?"""
import json,os,re
N=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))
SC={s['id']:' '.join(s['lines']) for s in N['scenes']}
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+('-'+O[n%10] if n%10 else '')
    if n<1000: return O[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
    return w(n//1000)+' thousand'+(' '+w(n%1000) if n%1000 else '')
def seq(L,last=', '): return ', '.join(map(w,L[:-1]))+last+w(L[-1])
def say(scene,*parts):
    """every part (built from computed numbers) is really spoken in that scene"""
    for p in parts: assert p.lower() in SC[scene].lower(),(scene,p)

from math import gcd
def visits(s,L):
    # turn tooth by tooth: contact k joins small tooth k%s and large tooth k%L; painted = small tooth 0
    seen=[]
    for k in range(3*s*L):
        if k%s==0 and k%L not in seen: seen.append(k%L)
    return seen
C=[5,6,7,35,42]; ci=2
v=visits(30,42); ans=len(v)
assert ans==C[ci]==42//gcd(30,42)
assert v==[0,30,18,6,36,24,12]
say('question',seq(C,', or '))
say('sol1-step','from zero to '+w(41))
say('sol1-list',seq(v),w(ans)+' teeth!')
raw=[a+30 for a in v]; assert raw==[30,60,48,36,66,54,42]          # sums spoken before wrapping
assert [r%42 for r in raw]==v[1:]+[0]
for r in (60,48,66,54,42): say('sol1-list',w(r))
g=gcd(30,42); assert sorted(v)==list(range(0,42,g)) and g==6
say('sol2',seq(sorted(v)),f"blocks of {w(g)}. That's {w(42//g)} blocks, and each step is {w(30//g)} blocks")
assert gcd(5,7)==1
# traps
assert 30//g==C[0]; assert g==C[1]; assert C[3]==42-ans; assert C[4]==42 and 1 not in v and 1%6
say('traps','Choice A, '+w(30//g),'Choice B, '+w(g),'Choice D, '+w(42-ans),'Choice E, '+w(42))
# variant
u=visits(16,36); assert len(u)==9==36//gcd(16,36) and gcd(16,36)==4 and sorted(u)==list(range(0,33,4))
say('variant-answer','up to '+w(max(u)),w(len(u))+' teeth!')
# pre-pause gear picture is a sketch: drawn tooth counts 12 and 17, not a choice and no common factor that hints at 7
assert not {12,17,17//gcd(12,17)}&set(C)
# solution 2: steps of 5 blocks on a ring of 7 first come home after 7 steps, having hit every block
assert next(m for m in range(1,50) if 5*m%7==0)==7 and {5*m%7 for m in range(7)}==set(range(7))
say('sol2','it takes '+w(7)+' steps to get back')

# ---- gears in Composition.tsx: they turn at most 1/5 tooth a frame (no strobing), and the mesh is right ----
from fractions import Fraction as F
from math import pi
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(D + '/words.json'))
TL = {s['id']: s for s in json.load(open(D + '/../../../public/' + os.path.basename(D) + '/timeline.json'))['scenes']}
SRC = open(D + '/Composition.tsx').read()
IDS = {'Intro': 'intro', 'Step': 'sol1-step'}
def word(sid, i, x, nth=0): return TL[sid]['lines'][i]['from'] + [f for a, f in W[f'{sid}:{i}'] if a == x][nth]
for comp, body in re.findall(r"^const (\w+): SceneComponent = (.*?)^(?:\};|\);)", SRC, re.S | re.M):
    m = re.search(r"const n = (rp)\(f, (.*)\);", body)
    assert ('n={n}' in body) == bool(m) == (comp in IDS), comp
    if not m: continue
    sid = IDS[comp]
    env = {'w': lambda i, x, nth=0, sid=sid: word(sid, i, x, nth), **{f'L{i}': l['from'] for i, l in enumerate(TL[sid]['lines'])}}
    xs, ns = eval('[' + m[2] + ']', env)
    for x0, x1, a, b in zip(xs, xs[1:], ns, ns[1:]):
        assert x1 > x0 and 0 <= F(b - a, x1 - x0) <= F(1, 5), (comp, x0, x1, a, b)
    if comp == 'Step': assert ns == [0, 30] and xs[1] <= TL[sid]['lines'][3]['from']   # one full turn of the 30-tooth gear, done before "teeth pass one for one"
assert '{ n: n0, R: n0 * k' in SRC and 'mkCfg(12, 17, 14' in SRC and 'mkCfg(30, 42, 6' in SRC   # sketch 12 / 17 teeth, true 30 / 42, same tooth size
assert SRC.count('n={f /') == 0 and SRC.count('n={n}') == 3
# the teeth of the two gears always sit half a tooth off each other at the meeting spot (sketch 12/17 and true 30/42)
for a, b in ((12, 17), (30, 42)):
    for q in range(0, 4 * 60 + 1):
        n = q / 4
        gap = (2 * pi * n / a) * a / (2 * pi) - (pi - (pi + pi / b - 2 * pi * n / b)) * b / (2 * pi)
        assert abs(gap % 1 - 0.5) < 1e-9
# the ring: tooth k of the large gear sits k/42 of a turn round, and the painted teeth are exactly the multiples of 6
assert [k for k in range(42) if k % 6 == 0] == sorted(v) and 'const PAINTED = [0, 30, 18, 6, 36, 24, 12]' in SRC
assert all(k % 6 for k in range(42) if k not in v) and 1 not in v and 42 - len(v) == 35
# the drawn gears turn opposite ways, one tooth of each per unit of n; follow the paint on the drawn large gear itself
assert 'const rot = g.dir * (n / g.n) * 360' in SRC and re.findall(r"dir: (-?1), lab", SRC) == ['1', '-1']
assert "(i === 0 ? 0 : Math.PI + Math.PI / c[1].n)" in SRC and 'for (let k = 0; k < g.n; k++) toothPts(g, ph, k)' in SRC
for a, b, want in ((30, 42, v), (16, 36, u)):
    hit = []
    for t in range(3 * b):                                    # t full turns of the small gear: its tooth 0 is back at the meeting spot
        n = t * a
        near = [k for k in range(b) if abs((pi + pi / b + 2 * pi * k / b - 2 * pi * n / b - (pi + pi / b) + pi) % (2 * pi) - pi) < 1e-6]
        assert len(near) == 1
        if near[0] not in hit: hit.append(near[0])
    assert hit == want
assert u == [0, 16, 32, 12, 28, 8, 24, 4, 20]
# sol2: 7 steps of 5 blocks = 5 rings of 7 blocks = the first time home
assert 7 * 5 * 6 == 5 * 42 == 7 * 30 and r'7 \text{ steps of } 5 \text{ blocks}' in SRC and r'= 5 \text{ rings of } 7 \text{ blocks}' in SRC
print('OK',ans,len(u))
