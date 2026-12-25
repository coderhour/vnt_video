"""Checks for amc_practice_amc8_mock_test_template:c2-778: all seatings, every spoken rule, count and trap, the variant."""
import json,os,sys
from itertools import product
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(HERE+'/narration.json'))
SC={s['id']:[N['captions'].get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def has(scene,*parts):
    """each computed string is really spoken in that scene (captions with digits)"""
    for p in parts: assert any(p in l for l in SC[scene]), f'not in {scene}: {p}'
C=[0,1,2,3,4]; I=2
def bad(s):
    """seats whose sentence does not fit their type (1 = knight)"""
    n=len(s); return [i for i in range(n) if (s[i-1]==0 and s[(i+1)%n]==0)!=(s[i]==1)]
def sols(n): return [s for s in product((0,1),repeat=n) if not bad(s)]
A=sols(5); assert A and {sum(s) for s in A}=={2}=={C[I]}
has('sol1-answer','2 of the 5 are knights!'); has('sol1-answer','knight, liar, knight, liar, liar'); assert (1,0,1,0,0) in A
# rules, in every valid seating of 3 to 12 seats
for n in range(3,13):
    for s in sols(n):
        for i in range(n):
            nb=s[i-1]+s[(i+1)%n]; assert nb==0 if s[i] else nb>=1
# tests: zero -> everyone tells the truth; one -> exactly the two far seats break
assert bad((0,)*5)==[0,1,2,3,4] and bad((1,0,0,0,0))==[2,3]
for s in product((0,1),repeat=5):   # three or more knights: some touch; three separate knights need 3 + 3 = 6 seats
    if sum(s)>=3: assert any(s[i] and s[(i+1)%5] for i in range(5))
has('sol1-test','already 6 people')
# groups: knight + 1 or 2 liars
def groups(s):
    k=s.index(1); t=s[k:]+s[:k]; return sorted(len(g)+1 for g in ''.join(map(str,t)).split('1')[1:])
assert {tuple(groups(s)) for s in A}=={(2,3)}
def parts(n): return [(a,b) for a in range(n) for b in range(n) if 2*a+3*b==n]
assert parts(5)==[(1,1)]
# traps
assert bad((1,0,1,0,1))==[0,4]
B=[s for s in product((0,1),repeat=5) if sum(s)==4]; assert all(any(s[i] and s[(i+1)%5] for i in range(5)) for s in B)
has('traps','A, 0','E, 4','D, 3')
# variant
V=sols(7); assert {sum(s) for s in V}=={3} and parts(7)==[(2,1)] and {tuple(groups(s)) for s in V}=={(2,2,3)}
has('variant-answer','3 knights!','groups are 3, 2 and 2')
print('all checks pass')
