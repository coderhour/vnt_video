"""verify.py for amc_practice_amc8_arithmetic_template:c1-199"""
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

CH,ci=[4,5,6,7,8],3
def got(lo,hi,D): return [(a,b) for b in range(2,D+1) for a in range(1,b) if gcd(a,b)==1 and lo<F(a,b)<hi]
T,H2,Q=F(1,3),F(1,2),F(1,4)
A=got(T,H2,12); assert len(A)==CH[ci]==7==len({F(a,b) for b in range(1,13) for a in range(13) if T<F(a,b)<H2})
for a,b in A: said('sol1-small' if b<9 else 'sol1-big',f'{a}/{b}')
assert not [b for _,b in A if b in(2,3,4,6)] and 2*2<5<3*2
assert all((T<F(a,b)<H2)==(2*a<b<3*a) for b in range(2,13) for a in range(1,b))
hit={b:[a for a in range(1,b) if T<F(a,b)<H2] for b in range(2,13)}
assert {b:len(h) for b,h in hit.items() if h}=={5:1,7:1,8:1,9:1,10:1,11:2,12:1} and hit[10]==[4] and F(4,10)==F(2,5)
assert F(3,9)==F(2,6)==F(4,12)==T and F(3,6)==F(6,12)==H2
top=[[b for x,b in A if x==a] for a in range(1,6)]; assert top==[[],[5],[7,8],[9,11],[11,12]] and max(a for a,_ in A)==5 and 2*6>=12
said('sol2','1 + 2 + 2 + 2','7 and 8 both','9 and 11 work','11 and 12')
# traps E 8 keeps 4/10; C 6 one eleventh missed; B 5 tops<=4; A 4 stops at ninths
assert sum(map(len,hit.values()))==8 and len({b for _,b in A})==6 and len([1 for a,_ in A if a<=4])==5 and len([1 for _,b in A if b<=9])==4
assert [f for f in A if f[0]>4]==[(5,11),(5,12)]
V=got(Q,H2,9); assert [[b for x,b in V if x==a] for a in range(1,5)]==[[3],[5,7],[7,8],[9]] and len(V)==6 and 2*5+1==11>9
assert Q<F(2,6)==F(3,9)==T<H2
assert hit[5]==[2] and hit[9]==[4] and hit[11]==[4,5]; said('sol1-small','only 2/5'); said('sol1-big','only 4/9','only 4/11 and 5/11')
assert all(2*a+1>9 for a in range(5,9))
print('ok')
