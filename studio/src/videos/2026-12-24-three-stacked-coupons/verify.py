"""Verify amc_practice_amc8_mixed_template:c1-059: derives the answer, the variant, every trap and the spoken numbers."""
import json,os,sys
from fractions import Fraction as F
from itertools import permutations,combinations
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    """every derived number must appear, in this order, in that line's caption"""
    t=S[scene][line].replace(',',''); i=0
    for p in map(str,parts):
        j=t.find(p,i)
        while j>=0 and ((j and t[j-1].isdigit() and p[0].isdigit()) or (t[j+len(p):j+len(p)+1].isdigit() and p[-1].isdigit())): j=t.find(p,j+1)
        assert j>=0,(scene,line,p,S[scene][line]); i=j+len(p)
def parts(xs):
    """all ways to split a list into orders"""
    if not xs: yield []; return
    for p in parts(xs[1:]):
        yield [[xs[0]]]+p
        for i in range(len(p)): yield p[:i]+[[xs[0]]+p[i]]+p[i+1:]
def finals(x,co):
    r={}
    for p in permutations(co):
        y=F(x); t=[y]
        for k,v in p: y=y*v if k=='x' else y-v; t.append(y)
        r[p]=t
    return r
Q,Tw,Th=('x',F(3,4)),('-',12),('x',F(2,3)); co=(Q,Tw,Th); ch=[60,72,76,84,90]
low=lambda x,c: min(t[-1] for t in finals(x,c).values())
sol=[x for x in range(1,2001) if low(x,co)==30]; assert sol==[84]==[ch[3]]      # low() rises with x, so no other real x either
assert all(low(F(x,4)+F(1,4),co)>low(F(x,4),co) for x in range(4,2000))
f=finals(84,co); assert {p for p,t in f.items() if t[-1]==30}=={(Q,Th,Tw),(Th,Q,Tw)}
say('question',2,25,12); say('question',4,30); say('question',6,*ch); assert Q[1]==1-F(25,100) and Th[1]==1-F(1,3)
# what the 12 saves, by position: compare with the two percent coupons alone
sav={p:F(84)*Q[1]*Th[1]-t[-1] for p,t in f.items()}
assert sav[(Tw,Q,Th)]==sav[(Tw,Th,Q)]==6 and {sav[(Q,Tw,Th)],sav[(Th,Tw,Q)]}=={8,9} and sav[(Q,Th,Tw)]==12
say('sol1-order',3,12,F(3,4)*12,9,F(2,3)*9,6); say('sol1-order',4,12)
assert Q[1]*Th[1]==F(1,2); say('sol1-solve',1,12,30); say('sol1-solve',2,30,12,42); say('sol1-solve',4,2*42)
say('sol2',1,12,42); assert F(42)/Th[1]==63 and F(63)/Q[1]==84; say('sol2',2,42,42//2,63); say('sol2',3,25,63,63//3); say('sol2',4,4*21)
assert 60*F(1,2)==30; say('traps',0,60,60,30)
t=finals(72,co); assert t[(Tw,Q,Th)][1]==60 and t[(Tw,Q,Th)][-1]==30; say('traps',1,72,12,60,60,30); say('traps',2,12,low(72,co),30); assert low(72,co)==24
t=finals(76,co)[(Q,Tw,Th)]; assert t==[76,57,45,30] and low(76,co)==26; say('traps',4,*t,26)
say('traps',5,90,90,45,12,low(90,co)); assert low(90,co)==33
V=(('x',F(4,5)),('-',15),('x',F(3,4))); assert [x for x in range(1,2001) if low(x,V)==33]==[80]
say('variant',0,20,15); say('variant',1,33); say('variant-answer',0,15,33,15,48); assert F(4,5)*F(3,4)==F(3,5) and 48//3==16
say('variant-answer',2,48); say('variant-answer',3,16); say('variant-answer',4,80)
print('ok')
