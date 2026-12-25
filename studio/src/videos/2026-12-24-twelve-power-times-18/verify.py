"""Verify number_theory c1-276. Derives every spoken number, then checks the derived sentence pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])
def lst(x,w='or'): x=[str(i) for i in x]; return ', '.join(x[:-1])+f', {w} '+x[-1]

def cube(x):
    lo,hi=0,1
    while hi**3<x: hi*=2
    while lo<hi:
        m=(lo+hi)//2
        if m**3<x: lo=m+1
        else: hi=m
    return lo**3==x
def e(x,p):
    k=0
    while x%p==0: x//=p;k+=1
    return k
ch=[5,6,7,10,20]; g=[n for n in range(1,30) if cube(12**n*18)]; ok=[n for n in g if n<=20]
assert len(ok)==7==ch[2]; say('question',3,lst(ch)); say('sol1-which',4,lst(ok),g[len(ok)]); say('sol1-which',6,len(ok)); say('sol1-which',1,', '.join(map(str,ok[:3])))
for n in range(1,21):
    x=12**n*18; assert (e(x,2),e(x,3))==(2*n+1,n+2) and 2**(2*n+1)*3**(n+2)==x
assert 12*18==216==6**3; say('sol2',0,216); say('sol2',1,f'{e(12**2*18,2)} twos'); say('sol2',2,f'{e(12**3*18,2)} twos')
assert all((n in ok)==(n%3==1) for n in range(1,21)) and len([n for n in ok if n<=18])==6 and 19 in ok and 20 not in ok
assert len([n for n in ok if n<=13])==5; assert len(range(3,21,3))==6 and max(range(3,21,3))==18; assert len(range(2,21,2))==len(range(1,21,2))==10
v=[n for n in range(1,26) if cube(6**n*48)]; assert len(v)==8; say('variant-answer',3,lst(v,'and')); say('variant-answer',5,8)
assert 48==16*3 and all((e(6**n*48,2),e(6**n*48,3))==(n+4,n+1) for n in range(1,26))
say('variant-answer',2,', '.join(map(str,v[:3])),', '.join(str(n+4) for n in v[:3]))
assert all(cube(12**n*18)==(e(12**n*18,2)%3==0 and e(12**n*18,3)%3==0) for n in range(1,21))   # both directions
assert len(ok)-1==6 and ok[0]==1 and not set(range(3,21,3))&set(ok); say('traps',1,'3, 6, 9','start at one')
print('ok')
