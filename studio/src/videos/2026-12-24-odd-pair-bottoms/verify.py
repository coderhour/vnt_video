"""Recomputes the answer, the variant, every spoken number and every trap, then checks the narration against them."""
import json,os,re
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q=next(q for q in B['questions'] if q['id']=='c1-030')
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
P=[(k,k+2) for k in range(1,20,2)]; assert P[-1]==(19,21) and len(P)==10
assert len([k for k in range(1,21) if k%2])==10
S=sum(F(1,a*b) for a,b in P); assert S==OK==F(10,21); REVEAL=9
f=lambda p:f'1/({p[0]}×{p[1]})'
say('question',1,*map(f,P[:3])); say('question',2,f(P[-1])); say('asked',0,*(a for a,_ in P[:3]),P[-1][0]); say('asked',1,20,len(P))
run=[sum(F(1,a*b) for a,b in P[:i+1]) for i in range(10)]
assert all(t==F(i+1,P[i][1]) for i,t in enumerate(run))      # top = count, bottom = last odd number
also('1×3'); say('sol1',1,run[0])
for i,l in ((1,2),(2,3)):
    b=P[i][0]*P[i][1]; also(b,f'{P[i][0]}×{P[i][1]}'); say('sol1',l,b,run[i-1],over(run[i-1],b),f'1/{b}',over(run[i],b),run[i])
say('sol1',4,*run[:3]); say('sol1',6,f(P[3]),'1/63',run[2],over(run[2],63),over(run[3],63)); say('sol1',7,run[3],P[3][1])
assert 28//7==4 and 63//7==9; say('sol1',8,10,21)
d=F(1,3)-F(1,5); say('sol2',1,'1/3','1/5',over(F(1,3),15),over(F(1,5),15),over(d,15)); assert F(1,15)==d/2; say('sol2',2,'1/15')
assert all(F(1,a*b)==(F(1,a)-F(1,b))/2 for a,b in P); say('sol2',5,'1/3','1/5','1/7')
W=1-F(1,21); assert W/2==S; say('sol2',7,'1/21'); say('sol2',8,'1/21',W,S)
assert CH[4]==W and CH[2]==F(1,2)*1 and CH[3]==F(*P[-1])>F(1,2)>S and CH[0]==F(1,21)<F(1,3)
say('traps',0,W); say('traps',1,'1/2','1/21'); say('traps',2,'19/21'); say('traps',3,'20/21','1/2'); say('traps',4,'1/21','1/3')
V=[(k,k+2) for k in range(3,12,2)]; VAR=sum(F(1,a*b) for a,b in V); e=F(1,3)-F(1,13); assert VAR==e/2==F(5,39) and V[-1]==(11,13)
say('variant',0,f(V[0]),f(V[1])); say('variant',1,f(V[-1])); say('variant-answer',1,'1/3','1/13'); say('variant-answer',2,'1/3',over(F(1,3),39),'1/13',over(F(1,13),39),over(e,39))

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
