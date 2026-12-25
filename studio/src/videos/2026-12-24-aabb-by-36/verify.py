"""Verify number_theory c1-049. Derives every spoken number, then checks the derived sentence pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])
def lst(x,w='or'): x=[str(i) for i in x]; return ', '.join(x[:-1])+f', {w} '+x[-1]

def f(d,lo=1): return [1100*a+11*b for a in range(lo,10) for b in range(10) if (1100*a+11*b)%d==0]
ch=[1,2,3,4,5]; g=f(36); assert len(g)==3==ch[2] and g==[1188,5544,9900]
assert g==[n for n in range(1000,10000) if n%36==0 and str(n)[0]==str(n)[1] and str(n)[2]==str(n)[3]]
say('question',4,lst(ch)); say('question',2,3355); say('sol1-nine',6,len(g))
B=[b for b in range(10) if (11*b)%4==0]; assert B==[0,4,8]; say('sol1-four',5,lst(B)); say('variant-answer',0,lst(B))
pairs=[(b,[a for a in range(1,10) if 2*(a+b)%9==0]) for b in B]
say('sol1-nine',4,'. '.join(f'If B is {b}, A is {a[0]}' for b,a in pairs)); assert all(len(a)==1 for _,a in pairs)
assert all(a+b in(9,18) for a in range(1,10) for b in range(10) if 2*(a+b)%9==0) and [(a,b) for a in range(10) for b in range(10) if a+b==18]==[(9,9)]
assert 3355==11*305 and all(1100*a+11*b==11*(100*a+b) for a in range(10) for b in range(10))
M=[m for m in range(100,1000) if m%36==0]; Z=[m for m in M if m//10%10==0]
say('sol2',4,len(M),lst(Z,'and')); say('sol2',5,lst([11*z for z in Z],'and'))
assert len([n for n in g if n%100])==2                      # B: B=0 forgotten
z=f(36,0); assert len(z)==4 and z[0]==0                       # D: A=0 let in
assert len(f(18))==5                                          # E: tests for 2 and 9
v=f(12); assert len(v)==9; say('variant-answer',5,9)
R={b:[a for a in range(1,10) if (1100*a+11*b)%12==0] for b in B}
say('variant-answer',2,f'If B is 0, A is {lst(R[0])}. If B is 4, A is {lst(R[4])}'); say('variant-answer',3,lst(R[8]))
from math import gcd
assert gcd(4,9)==gcd(11,36)==gcd(4,3)==1 and M[0]==108 and M[-1]==972
assert {a+b for b in B for a in range(1,10) if (a+b)%9==0}=={9}   # not 0 (A >= 1), not 18 (B is never 9)
print('ok')
