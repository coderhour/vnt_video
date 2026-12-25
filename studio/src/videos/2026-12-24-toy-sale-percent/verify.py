"""Verify amc_practice_amc8_mock_test_template:c2-527: derives the answer, the variant, every trap and the spoken numbers."""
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
def solve(m,f,t):
    """markup m, fraction f at full price, total t more: percent off; the cost and the number of toys cancel"""
    r={((1+m)*c-((1+t)*c*n-f*n*(1+m)*c)/((1-f)*n))/((1+m)*c) for c in(F(1),F(100),F(7)) for n in(f.denominator,5*f.denominator)}
    assert len(r)==1; return r.pop()
ch=[20,30,40,45,60]; a=solve(F(1,2),F(3,4),F(35,100)); assert a==F(40,100) and 100*a==ch[2]
say('question',1,50); say('question',3,35); say('question',5,*ch)
full=150; take=400*135//100; sale=take-3*full; drop=full-sale
say('sol1-setup',1,100); say('sol1-setup',3,50,100,full); say('sol1-setup',4,400); say('sol1-setup',5,35,400,35*400//100,take)
say('sol1-sale',0,full,3*full); say('sol1-sale',1,take,3*full,sale); say('sol1-sale',2,full,sale,drop); assert (take,sale,drop)==(540,90,60) and F(drop,full)==F(2,5); say('sol1-sale',3,drop,full); say('sol1-sale',4,40)
say('sol2',0,35,135); assert take==4*135; say('sol2',1,full,full-135); say('sol2',2,3*15,3*15); say('sol2',3,135,45,135-45); assert 135-45==sale and F(sale,full)==F(60,100); say('sol2',4,90,60,150,40)
assert F(15)/F(3,4)==20 and F(15)/F(1,4)==60==drop; say('traps',0,20,15,15,50,35); say('traps',1,15,60)
assert full*70//100==105!=sale; say('traps',2,30,30,150,105,90); assert F(3,4)*60==45; say('traps',3,45,60,60); say('traps',4,60,60,150,60)
v=solve(F(1),F(4,5),F(9,10)); assert v==F(1,4); say('variant',2,90)
say('variant-answer',0,5,100,200); say('variant-answer',1,500,90,500*90//100,500*190//100); say('variant-answer',2,4,4*200,950-800); say('variant-answer',3,200-150,200); say('variant-answer',4,25)
print('ok')
