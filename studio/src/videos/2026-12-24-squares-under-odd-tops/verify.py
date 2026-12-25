"""Recomputes the answer, the variant, every spoken number and every trap, then checks the narration against them."""
import json,os,re
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q=next(q for q in B['questions'] if q['id']=='c1-094')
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
T=[(2*n+1,n) for n in range(1,10)]; assert T[-1]==(19,9) and len(T)==9
v=lambda t,n:F(t,n*n*(n+1)**2); f=lambda t,n:f'{t}/({n}²×{n+1}²)'
S=sum(v(*x) for x in T); assert S==OK==F(99,100); REVEAL=9
say('question',1,f(*T[0]),f(*T[1])); say('question',2,f(*T[2]),f(*T[-1])); say('asked',1,3,5,7,19,9)
r=[sum(v(*x) for x in T[:i+1]) for i in range(9)]; assert all(t==1-F(1,(i+2)**2) for i,t in enumerate(r))
also('1²','2²','3²','2²×3²'); say('sol1',1,r[0]); say('sol1',2,'4×9',4*9,'5/36'); assert v(*T[1])==F(5,36)
say('sol1',3,r[0],over(r[0],36),'5/36',over(r[1],36),r[1]); assert 9*16==144; say('sol1',4,'9×16','7/144'); assert v(*T[2])==F(7,144)
say('sol1',5,r[1],over(r[1],144),'7/144',over(r[2],144),r[2]); say('sol1',6,*r[:3]); say('sol1',7,4,9,16); say('sol1',8,'10²',10**2)
assert all(t==(n+1)**2-n*n for t,n in T); assert all(v(t,n)==F(1,n*n)-F(1,(n+1)**2) for t,n in T)
say('sol2',1,3,4,1,5,9,7,16); say('sol2',3,'5/36',over(F(1,4),36),over(F(1,9),36),'1/4','1/9')
say('sol2',4,100,81,19,'1/81','1/100'); say('sol2',5,'1/4','1/9','1/16'); say('sol2',7,'1/100',1-F(1,100))
assert CH[2]==1-F(1,10) and CH[4]==1+F(1,100) and CH[0]==v(*T[0]) and CH[1]==F(9**2,10**2)
say('traps',0,CH[2],'1/10'); say('traps',1,CH[4],'1/100'); say('traps',2,CH[0],8); assert len(T)-1==8
say('traps',3,CH[1],'9²','10²'); say('traps',4,1-CH[1],r[1]); assert 1-r[1]<1-CH[1]
V=T[1:5]; VAR=sum(v(*x) for x in V); assert VAR==F(1,4)-F(1,36)==F(2,9)
say('variant',0,f(*V[0]),f(*V[1])); say('variant',1,f(*V[2]),f(*V[3])); say('variant-answer',0,'1/4'); say('variant-answer',1,'6²',6**2,'1/36')
say('variant-answer',2,'1/4',over(F(1,4),36),'1/36',over(VAR,36))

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
