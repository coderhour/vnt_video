"""verify.py for amc_practice_amc8_mixed_template:c1-388"""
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

CH,ci=[9,12,15,48,60],1
def facs(ps):
    L=[1]
    for p,e in ps: L=[x*p**i for x in L for i in range(e+1)]
    return sorted(L)
n=2**5*3**4*5**2; D=facs([(2,5),(3,4),(5,2)]); assert D==[d for d in range(1,n+1) if n%d==0]
A=[d for d in D if d%6==0 and d%12]; assert len(A)==CH[ci]==12
assert 18 in A and 24 in D and 24==2*12 and 24 not in A
base=[6*3**i for i in range(4)]; said('sol1-count',W(base)); assert sorted(x*k for x in base for k in(1,5,25))==A
v=lambda x,p: 0 if x%p else 1+v(x//p,p)
assert {v(d,2) for d in A}=={1} and {v(d,3) for d in A}=={1,2,3,4} and {v(d,5) for d in A}=={0,1,2}
assert all((d%6==0)==(v(d,2)>=1 and v(d,3)>=1) and (d%12==0)==(v(d,2)>=2 and v(d,3)>=1) for d in D)
m6=[d for d in D if d%6==0]; m12=[d for d in D if d%12==0]; assert len(m6)==5*4*3==60 and len(m12)==4*4*3==48 and set(m12)<set(m6)
said('sol2','5 × 4 × 3 is 60','4 × 4 × 3 is 48')
# traps E 60, D 48, A 9 at least two 3s, C 15 zero 3s allowed
assert len([d for d in A if v(d,3)>=2])==9 and len([d for d in D if v(d,2)==1])==15==5*3 and 10 in D and 10%6
V=facs([(2,6),(3,2),(5,3)]); vv=[d for d in V if d%10==0 and d%50]; assert len(vv)==18==6*1*3
assert {v(d,2) for d in vv}==set(range(1,7)) and {v(d,5) for d in vv}=={1} and {v(d,3) for d in vv}=={0,1,2} and 50==2*5*5
assert all((d%10==0)==(v(d,2)>=1 and v(d,5)>=1) and (d%50==0)==(v(d,2)>=1 and v(d,5)>=2) for d in V)
print('ok')
