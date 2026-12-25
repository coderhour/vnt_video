"""Verify amc_practice_amc8_arithmetic_template:c1-290: derives the answer, the variant, every trap and the spoken numbers."""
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
def pay(p,off,need): return sum(sum(o)-(off if sum(o)>=need else 0) for o in p)
I=[25,22,17,14,9,7]; ch=[54,64,74,84,94]; T=sum(I); say('question',2,*I); say('question',3,10,30); say('question',5,*ch)
al=[(pay(p,10,30),p) for p in parts(I)]; best=min(al)[0]; assert best==64==ch[1] and len(al)==203
win=[sorted(sorted(o) for o in p) for v,p in al if v==best]; assert win==[[[7,25],[9,22],[14,17]]]   # the only winning split
say('sol1-cap',1,25,22,25+22,17,14,17+14,9,7,9+7); say('sol1-cap',2,T); say('sol1-cap',4,4*30,T); say('sol1-cap',5,3*30)
assert T==94 and 3*30<=T<4*30; say('sol1-pack',0,T-90); say('sol1-pack',2,25,7,25+7); say('sol1-pack',3,22,9,22+9,17,14,17+14)
say('sol1-pack',4,3*10,T); say('sol1-pack',5,T-30)
assert max(I)<30 and len(I)//2==3; say('sol2',1,max(I),30); say('sol2',4,32,31,31); say('sol2',5,32-10,31-10,31-10,best)
say('traps',0,T-40); say('traps',1,T-20); assert min(pay(p,10,30) for p in parts(I) if any(sorted(o)==[22,25] for o in p))==T-20
say('traps',2,25,22,47,9,7,16); say('traps',3,pay([I],10,30),T); say('traps',4,T)
V=[33,28,24,16,13,8]; v=min(pay(p,12,40) for p in parts(V)); assert v==86==sum(V)-36
say('variant',0,*V); say('variant',1,12,40); say('variant-answer',0,sum(V)); say('variant-answer',1,120,160); assert 120<=sum(V)<160
say('variant-answer',2,33,8,28,13,24,16); say('variant-answer',3,33+8,28+13,24+16); say('variant-answer',4,36); say('variant-answer',5,v)
print('ok')
