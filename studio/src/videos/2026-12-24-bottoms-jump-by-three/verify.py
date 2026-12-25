"""Recomputes the answer, the variant, every spoken number and every trap, then checks the narration against them."""
import json,os,re
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q=next(q for q in B['questions'] if q['id']=='c1-082')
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
P=[(k,k+3) for k in range(1,29,3)]; assert P[-1]==(28,31) and len(P)==10 and (28-1)//3==9
assert all(P[i][1]==P[i+1][0] for i in range(9)); f=lambda p:f'1/({p[0]}×{p[1]})'
S=sum(F(1,a*b) for a,b in P); assert S==OK==F(10,31); REVEAL=10
say('question',1,*map(f,P[:3])); say('question',2,f(P[-1])); say('asked',1,1,4,7,28,9,10)
j=F(1,4)-F(1,7); assert j==3*F(1,28); say('sol1',0,f(P[1]),'1/28'); say('sol1',1,'1/4','1/7')
say('sol1',2,'1/4',over(F(1,4),28),'1/7',over(F(1,7),28),over(j,28))
assert all(F(1,a*b)==(F(1,a)-F(1,b))/3 for a,b in P)
say('sol1',5,'1/4'); say('sol1',6,'1/4','1/7','1/10'); say('sol1',7,'1/31')
W=1-F(1,31); say('sol1',8,'31/31','1/31',W); assert W/3==S and 30//3==10; say('sol1',9,30,10)
r=[sum(F(1,a*b) for a,b in P[:i+1]) for i in range(10)]; assert all(t==F(i+1,P[i][1]) for i,t in enumerate(r))
say('sol2',1,r[0],'1/28',over(r[1],28),r[1]); say('sol2',2,'1/70',over(r[1],70),over(r[2],70),r[2]); assert 7*10==70
say('sol2',3,*r[:3]); say('sol2',4,10,31,r[9])
assert CH[3]==W and CH[2]==F(1,3) and CH[4]==1/W>1>W and CH[0]==F(1,31)<F(1,4) and S<F(1,3)
for i,c in enumerate((3,2,None,4,0)):
    if c is not None: say('traps',i,CH[c])
say('traps',3,W); say('traps',4,'1/4')
V=[(k,k+4) for k in range(1,22,4)]; VAR=sum(F(1,a*b) for a,b in V); w=1-F(1,25); assert V[-1]==(21,25) and VAR==w/4==F(6,25)
say('variant',0,*map(f,V[:3])); say('variant',1,f(V[-1])); say('variant-answer',1,'1/25',w); say('variant-answer',2,24,6)
for v,x in ((F(1,4),560),(F(1,7),389),(F(1,10),320),(F(1,31),212)): assert round(160+1600*v)==x      # brief.md coordinates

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
