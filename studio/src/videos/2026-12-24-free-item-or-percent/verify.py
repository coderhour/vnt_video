"""Verify amc_practice_amc8_arithmetic_template:c1-300: derives the answer, the variant, every trap and the spoken numbers."""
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
def cost(o):
    s=sum(o); c=[(s,'')]
    if len(o)>=3: c.append((s-min(o),'1'))
    if s>=100: c.append((F(s*4,5),'2'))
    return c
def plans(I):
    for p in parts(I):
        r=[(0,'')]
        for o in p: r=[(a+c,k+j) for a,k in r for c,j in cost(o)]
        yield from((c,''.join(sorted(k)),p) for c,k in r)
I=[40,35,30,25,10]; T=sum(I); ch=[110,112,114,119,130]; al=list(plans(I)); best=min(a[0] for a in al); assert best==110==ch[0] and T==140
say('question',1,*I); say('question',2,3); say('question',3,100,20); say('question',6,*ch); say('asked',0,T)
kinds={a[1] for a in al}; assert kinds=={'','1','2'}                       # never both deals, never one deal twice
sv=lambda A,t,k: t-min(a[0] for a in A if a[1]==k)
assert sv(al,T,'2')==28 and sv(al,T,'1')==30; say('sol1-deals',2,20,T,28,28); say('sol1-deals',4,40,35); say('sol1-deals',5,30,40,35,30); say('sol1-deals',6,30)
say('sol1-both',1,40+35,100); assert max(a+b for a,b in combinations(I,2))==75<100; say('sol1-both',2,30,T,30); say('sol1-both',3,best)
one=sorted({a[0] for a in al if a[1]=='1'},reverse=True); assert one==[130,115,110]; say('sol2',1,10,one[0],25,one[1],30,one[2])
say('sol2',2,T,28,T-28); assert [a for a in al if a[1]=='2' and a[0]<=112]==[a for a in al if a[1]=='2' and len(a[2])==1]; say('sol2',4,best)
say('traps',0,112,2); say('traps',1,114,10); say('traps',2,20,T-10,F(130*4,5),10,F(130*4,5)+10); assert F(130*4,5)+10==114
say('traps',3,119,3); say('traps',4,105,84,35); assert 40+35+30==105 and F(105*4,5)==84 and 84+25+10==119; say('traps',5,T-min(I),10)
V=[60,50,25,20,15]; av=list(plans(V)); tv=sum(V); v=min(a[0] for a in av); assert v==133 and {a[1] for a in av if a[0]==v}=={'12'}
say('variant',0,*V); say('variant-answer',0,tv,sv(av,tv,'2')); say('variant-answer',1,sv(av,tv,'1')); assert sv(av,tv,'1')==sorted(V)[-3]
say('variant-answer',2,60,50,110); say('variant-answer',3,F(110,5),3,15); say('variant-answer',4,22,15,sv(av,tv,'12')); say('variant-answer',5,v)
print('ok')
