"""Recomputes the answer, the variant, every spoken number and every trap, then checks the narration against them."""
import json,os,re
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__))
B=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json'))
Q=next(q for q in B['questions'] if q['id']=='c1-059')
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
P=[(k,k+1) for k in range(1,20)]; assert P[-1]==(19,20) and len(P)==19; f=lambda *a:'×'.join(map(str,a))
S=sum(a*b for a,b in P); assert S==OK==2660; REVEAL=9
say('question',1,*(f(*p) for p in P[:3])); say('question',2,f(*P[-1])); say('asked',0,1,19); say('asked',1,len(P))
pr=[a*b for a,b in P[:4]]; tot=[sum(pr[:i+1]) for i in range(4)]; tri=[3*t for t in tot]; three=[f(k,k+1,k+2) for k in range(1,5)]
say('sol1',0,*pr); say('sol1',1,*tot); say('sol1',2,*tri); assert tri==[k*(k+1)*(k+2) for k in range(1,5)]
for a,b in zip(tri,three): say('sol1',3,a,b)
say('sol1',5,'4×5',6); say('sol1',6,'19×20',21); say('sol1',7,'19×20×21',3); assert 19*20*21==3*S and 21//3==7
say('sol1',8,21,7,'19×20',19*20,f(380,7)); assert 380*7==S
assert all(3*a*b==a*b*(b+1)-(a-1)*a*b and (b+1)-(a-1)==3 for a,b in P)
say('sol2',0,'19×20'); say('sol2',1,'3×4',2,5,3); say('sol2',2,'3×4'); say('sol2',3,'3×4×5','2×3×4',3*4*5,2*3*4,60-24,f(3,12)); assert 3*12==36
assert (P[0][0]-1,P[0][1]+1)==(0,3) and 3*1*2==1*2*3-0*1*2; say('sol2',4,'1×2',0,3)
say('sol2',5,*three[:3]); say('sol2',7,'19×20×21',S)
assert CH[0]==F(19*20*21,6) and CH[4]==S+20*21 and CH[1]==sum(k*k for k in range(1,20)) and CH[3]==sum(k*k for k in range(1,21))
x=sum(range(1,20)); assert 2*x==19*20 and CH[1]+x==S and all(a*b-a*a==a for a,b in P)
say('traps',0,CH[0],'19×20×21'); say('traps',1,CH[4],'20×21',20*21); say('traps',2,CH[1],'1×1','2×2','19×19'); say('traps',3,'3×4','3×3')
say('traps',4,19,'19×20',x,CH[1],S); say('traps',5,CH[3],'20×20')
VAR=sum(k*(k+1) for k in range(5,11)); hi=10*11*12; lo=4*5*6; assert VAR==(hi-lo)//3==400
say('variant',0,'5×6','6×7','7×8'); say('variant',1,'10×11'); say('variant-answer',0,'10×11×12',hi); say('variant-answer',1,'5×6×7','4×5×6',lo)
say('variant-answer',2,hi,lo,hi-lo)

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
