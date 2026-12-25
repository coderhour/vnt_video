"""Recomputes the answer, the variant, every spoken number and every trap, then checks the narration against them."""
import json,os,re
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q=next(q for q in B['questions'] if q['id']=='c1-096')
def val(c):
    m=re.search(r'frac\{(\d+)\}\{(\d+)\}',c)
    return F(int(m[1]),int(m[2])) if m else F(re.search(r'\d+',c)[0])
CH=[val(c) for c in Q['choices']]; OK=CH[Q['correct_index']]
N=json.load(open(H+'/narration.json')); CAP=N['captions']
SC={s['id']:[CAP.get(l,l) for l in s['lines']] for s in N['scenes']}
D=set()                                   # every number string we have derived
def over(x,b):                            # x written over the bottom b
    t=x*b; assert t.denominator==1,(x,b); return f'{t.numerator}/{b}'
def say(scene,line,*parts):               # derived strings that this line (0-based) must contain
    for p in map(str,parts):
        assert re.search(r'(?<![\d/])'+re.escape(p)+r'(?![\d/])',SC[scene][line]),(scene,line,p,SC[scene][line]); D.add(p)
def also(*p): D.update(map(str,p))
for i,(a,b) in enumerate(zip('ABCDE',CH)):
    s=str(b); D.add(s); l=SC['question'][3 if i<3 else 4]
    assert re.search(rf'\b{a} is {re.escape(s)}(?!\d)',l),(a,s,l)
P=[(k,k+2) for k in range(1,9)]; assert P[-1]==(8,10) and len(P)==8; f=lambda p:f'1/({p[0]}×{p[1]})'
S=sum(F(1,a*b) for a,b in P); assert S==OK==F(29,45); REVEAL=10
say('question',1,*map(f,P[:3])); say('question',2,f(P[-1])); say('asked',1,1,2,3,8)
odd=[p for p in P if p[0]%2]; ev=[p for p in P if p[0]%2==0]
for l,T in ((1,odd),(5,ev)): say('sol1',l,*(f'{a}×{b}' for a,b in T),*(a*b for a,b in T))
def team(T,l0):
    t=F(1,T[0][0]*T[0][1])
    for i,(a,b) in enumerate(T[1:]):
        m=a*b; x=t+F(1,m)
        say('sol1',l0+i,t,f'1/{m}',over(t,m),over(x,m),x)
        t=x
    return t
A=team(odd,2); E=team(ev,6); assert A==F(4,9) and E==F(1,5) and A+E==S
say('sol1',9,A,over(A,45),E,over(E,45))
assert all(F(1,a*b)==(F(1,a)-F(1,b))/2 for a,b in P)
say('sol2',1,'1/3',1-F(1,3)); assert 1-F(1,3)==2*F(1,3); say('sol2',2,'1/2','1/4','1/8'); assert F(1,2)-F(1,4)==F(1,4)==2*F(1,8)
say('sol2',4,'1/3','1/2','1/4','1/5')
from collections import Counter
c=Counter(); [c.update({F(1,a):1}) or c.subtract({F(1,b):1}) for a,b in P]
left={k:v for k,v in c.items() if v}; assert left=={F(1):1,F(1,2):1,F(1,9):-1,F(1,10):-1}
say('sol2',6,'1/2','1/9','1/10'); u=1+F(1,2); v=F(1,9)+F(1,10)
say('sol2',7,9*10,'1/2',over(u,90),'1/9','1/10',over(v,90),over(u-v,90)); say('sol2',8,over((u-v)/2,90),S); assert (u-v)/2==S
assert CH[4]==u-v and CH[3]==u/2 and CH[2]==(u-F(1,9))/2 and CH[0]==(1-F(1,10))/2
say('traps',0,CH[4],over(u-v,90)); say('traps',1,CH[3],'1/2',u); say('traps',2,CH[2],'1/10'); say('traps',3,CH[0],'1/10',1-F(1,10))
V=P[:5]; VAR=sum(F(1,a*b) for a,b in V); x=F(1,6)+F(1,7); assert VAR==(u-x)/2==F(25,42)
say('variant',0,f(V[0]),f(V[1])); say('variant',1,f(V[-1])); say('variant-answer',0,'1/2','1/6','1/7')
say('variant-answer',1,6*7,'1/2',over(u,42),'1/6','1/7',over(x,42),over(u-x,42))

D.add(str(VAR))
# no fraction, product or number above 10 is spoken unless it was derived above
for k,L in SC.items():
    for l in L:
        for t in re.findall(r'\d+/\([^)]*\)|\d+/\d+|\d+²?(?:×\d+²?)+|\d+',l.replace('AMC 8','')):
            assert t in D or (t.isdigit() and int(t)<=10),('not derived',k,t,l)
# no answer before its reveal line
seen=[l for k in ('intro','asked','try1') for l in SC[k]]+SC['sol1'][:REVEAL]
assert not any(re.search(rf'(?<![\d/]){re.escape(str(OK))}(?![\d/])',l) for l in seen)
assert SC['sol1'][REVEAL].startswith(str(OK)) and 'ABCDE'[Q['correct_index']]+'!' in SC['sol1'][REVEAL]
pre=[l for k,L in SC.items() if k!='variant-answer' for l in L]+SC['variant-answer'][:-1]
assert not any(re.search(rf'(?<![\d/]){re.escape(str(VAR))}(?![\d/])',l) for l in pre)
assert SC['variant-answer'][-1].startswith(str(VAR))
print('OK answer',OK,'variant',VAR)
