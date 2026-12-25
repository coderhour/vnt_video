"""Checks for amc_practice_amc8_mock_test_template:c2-800: all circles by search, every spoken rule, count and trap, the variant."""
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
C=[5,9,10,15,20]; I=2
ok=lambda s,i,k:(not any(s[(i+j)%len(s)] for j in range(1,k+1)))==(s[i]==1)   # sentence about the next k people fits the type
def sols(n,k):
    """every valid circle: build seat by seat, drop a prefix as soon as a complete sentence breaks, then check the wrap"""
    P=[()]
    for m in range(1,n+1):
        P=[p+(b,) for p in P for b in (0,1)]
        if m>k: P=[p for p in P if (not any(p[m-k:m]))==(p[m-k-1]==1)]
    return [p for p in P if all(ok(p,i,k) for i in range(n))]
for n in (7,9,12): assert sorted(sols(n,2))==sorted(s for s in product((0,1),repeat=n) if all(ok(s,i,2) for i in range(n)))
A=sols(30,2); assert len(A)==3 and {sum(s) for s in A}=={10}=={C[I]}
has('sol1-answer','groups of 3','30 divided by 3','10 knights!')
assert (1,0,0)*10 in A and not all(ok((0,)*30,i,2) for i in range(30)) and not any(ok((0,)*30,i,2) for i in range(30))
for s in A:
    for i in range(30): assert sum(s[(i+j)%30] for j in range(3))==1       # any three in a row: exactly one knight
has('sol2','10 groups of 3','exactly one knight')
# traps
assert C[4]==30-10 and C[3]==30//2 and C[0]==30//6 and C[1]==30//3-1
alt=(1,0)*15; assert not ok(alt,0,2) and alt[2]==1       # the knight at seat 0 has a knight two ahead
six=(1,0,0,0,0,0)*5; assert sum(six)==5 and [i for i in range(6) if not ok(six,i,2)]==[1,2,3]   # five liars in a row break
three=(1,0,0,0,1); assert not ok(three,1,2)            # first of three liars tells the truth
assert not any(s[i]==s[(i+1)%30]==s[(i+2)%30]==0 for s in A for i in range(30))
has('traps','3 liars in a row','E, 20','D, 15','A, 5','B, 9','30 divided by 6')
# variant
V=sols(24,3); assert {sum(s) for s in V}=={6} and (1,0,0,0)*6 in V; has('variant-answer','groups of 4','24 divided by 4','6 knights!')
print('all checks pass')
