"""Verify amc_practice_amc8_arithmetic_template:c1-296: derives the answer, the variant, every trap and the spoken numbers."""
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
# everything in cents
def pay(n,price,off,per): t=n*price; return t-off*(t//per)
def most(price,off,per,money): return max(n for n in range(0,2000) if pay(n,price,off,per)<=money)
P=lambda n:pay(n,120,100,1000); ch=[41,44,45,46,50]; a=most(120,100,1000,5000); assert a==45==ch[2] and all(P(n+1)>P(n) for n in range(2000))
say('question',3,50); say('question',4,*ch); tag=lambda t:t-t//10   # whole-dollar tag totals
assert 18//10==1 and 1800%120==0; say('asked',0,18); say('sol1-tag',0,50); say('sol1-tag',1,5,5); say('sol1-tag',2,50-tag(50),55); assert tag(55)==50
say('sol1-tag',3,5,5,50); say('sol1-tag',4,50,60); say('sol1-tag',5,60,6,tag(60)); assert all((c-100*(c//1000)>5000)==(c>5500) for c in range(0,20000)); say('sol1-tag',6,55)
say('sol1-pens',0,10,12,40,48); assert 10*120==1200 and 40*120==4800; say('sol1-pens',1,48,55,7); assert 5*120==600; say('sol1-pens',2,5,6)
assert (5500-4800)//120==5; say('sol1-pens',4,a)
n0=5000//120; assert n0==41 and n0*120==4920 and 5000-P(n0)==480==4*120
say('sol2',0,41,49,20); say('sol2',1,4,4,4,80); say('sol2',2,4); assert 45*120==5400 and P(45)==4900 and (46*120)//1000==5; say('sol2',3,54,5,49); say('sol2',4,50,20); assert P(46)==5020 and all(P(n+1)>=P(n)+20 for n in range(2000)); say('sol2',6,45)
say('traps',0,n0); say('traps',1,n0+400//120,4); assert n0+400//120==44; say('traps',2,4,3,5000-4920,4)
assert 5000//108==46 and P(46)==5020; say('traps',3,46,10); say('traps',4,46,50,20); assert 5000//100==50 and P(50)==5400; say('traps',5,50,50,54)
v=most(150,200,2000,5000); assert v==36 and pay(36,150,200,2000)==5000; w=lambda t:t-2*(t//20)
assert {t//20*2 for t in range(40,60)}=={4} and w(54)==50 and w(60)==54 and all(w(t)>50 for t in range(55,500)) and all(w(t)>54 for t in range(61,500))
say('variant',1,2,20); say('variant',2,50); say('variant-answer',0,40,60,4); say('variant-answer',1,54,4,50,54,60); assert max(c for c in range(4000,6000) if c-200*(c//2000)<=5000)==5400; say('variant-answer',2,60,6,54); say('variant-answer',3,3,54,18,18); assert 18*3==54
say('variant-answer',4,v)
print('ok')
