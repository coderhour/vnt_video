"""verify.py for amc_practice_amc8_mock_test_template:c2-747"""
import json,os,re,sys
from math import gcd
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__)); N=json.load(open(H+'/narration.json'))
sys.path.insert(0,H+'/../../../../.claude/skills/math-explainer/scripts'); import tts
S={s['id']:' '.join(tts.digits(l) for l in s['lines']) for s in N['scenes']}; C={s['id']:' '.join(N['captions'].get(l) or tts.caption(l,True) for l in s['lines']) for s in N['scenes']}
def said(scene,*xs):
    """each derived text is in that scene's captions"""
    for x in xs: assert str(x) in C[scene],(scene,x)
W=lambda L,last=' and ':', '.join(map(str,L[:-1]))+last+str(L[-1])

CH,ci=[4,5,6,9,11],1
def seqs(a,z,t): return [s for s in range(1,z-a+1) if (R:=list(range(a,z+1,s)))[-1]==z and len(R)>=t]
A=seqs(1,100,3); assert len(A)==CH[ci]==5; said('sol1-terms',W(A)+' all work')
assert W([1,3,5],', ')+', up to 99' in C['asked'] and list(range(1,102,2))[-2:]==[99,101]
fac=lambda n:[d for d in range(1,n+1) if n%d==0]
assert 100-1==99; P=[(d,99//d) for d in fac(99) if d*d<=99]; said('sol1-climb',', '.join(f'{a} × {b}' for a,b in P[:-1])+f', and {P[-1][0]} × {P[-1][1]}')
assert all(99%k for k in range(2,12) if k not in(3,9,11)) and P[-1]==(9,11)
assert list(range(1,101,33))==[1,34,67,100] and list(range(1,101,99))==[1,100]
j=[99//s for s in A]; assert min(j)>=2; said('sol2',W(sorted(j),', or ')+' jumps')
# traps C 6 keeps 99; A 4 drops step 1; D 9 factors of 100; E 11 is a step
assert len(seqs(1,100,2))==6 and len([s for s in A if s>1])==4 and len(fac(100))==9 and 11 in A
V=seqs(4,60,4); assert len(V)==6; said('variant-answer','steps of '+W(V))
assert 60-4==56 and [(d,56//d) for d in fac(56) if d*d<=56]==[(1,56),(2,28),(4,14),(7,8)] and 56//14==4
assert sorted(set(fac(56))-set(V))==[28,56]
assert all(99/d<9 for d in range(12,100)) and [k for k in range(1,9) if 56%k]==[3,5,6]
print('ok')
