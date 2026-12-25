"""Verify 2026-12-24-arrows-spin-opposite-ways (geometry c1-170): solve for every match, and check on a quarter-second grid."""
import json,os,re,sys
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(D,'../../../../.claude/skills/math-explainer/scripts')); import tts
N=json.load(open(D+'/narration.json')); W=dict(one=1,two=2,three=3,four=4,five=5,six=6,seven=7,eight=8,nine=9,ten=10)
def nums(t):
    c=re.sub(r'AMC 8','',N['captions'].get(t) or tts.caption(t,True)).lower().replace(',','')
    return [W.get(x) or int(x) for x in re.findall(r'\d+|\b(?:'+'|'.join(W)+r')\b',c)]
def said(scene,line,want):
    """every derived number is spoken in that line, in this order"""
    t=next(s for s in N['scenes'] if s['id']==scene)['lines'][line-1]; it=iter(nums(t))
    assert all(w in it for w in want),(scene,line,want,t)
def unsaid(n,before):
    """the answer is not spoken as a result before its reveal (the choice list may name it)"""
    for s in N['scenes']:
        for k,t in enumerate(s['lines'],1):
            if (s['id'],k)==before: return
            if s['id']!='question': assert n not in nums(t),(s['id'],k,t)

from fractions import Fraction as F
def matches(Ta,Tb,end,same_way=False):
    """all times 0<t<=end where the clockwise angles agree mod 360. Both angles are linear, so t = k*360/(relative speed)."""
    a=F(360,Ta); b=-F(360,Tb) if not same_way else F(360,Tb); w=abs(a-b); out=[]; k=1
    while k*360/w<=end: out.append(k*360/w); k+=1
    for t in out: assert (a*t-b*t)%360==0
    # independent: walk a fine time grid (1/4 s) and look for exact agreement
    grid=[F(i,4) for i in range(1,4*end+1) if (a*F(i,4)-b*F(i,4))%360==0]
    assert grid==[t for t in out if t*4==int(t*4)]
    return out
CH=[1,4,5,8,9]; T=matches(45,36,180); assert len(T)==9==CH[4] and T==[20*i for i in range(1,10)]
said('question',3,[45]); said('question',4,[36]); said('question',5,[3]); said('question',6,CH)
a,b=360//45,360//36; assert (a*45,b*36)==(360,360)
said('sol1-speed',2,[45,360,45,a]); said('sol1-speed',3,[36,360,36,b])
said('sol1-meet',3,[a,b,a+b]); said('sol1-meet',4,[360,a+b,int(T[0])]); said('sol1-meet',5,[20,a,20,a*20]); said('sol1-meet',6,[b*20,(a+b)*20])
said('sol1-count',1,[3,3,60,180]); said('sol1-count',2,[int(t) for t in T]); said('sol1-count',4,[len(T)]); assert T[-1]==180
A,B=180//45,180//36; assert 180%45==180%36==0
said('sol2',2,[180,180,45,A]); said('sol2',3,[180,36,B]); said('sol2',4,[A,B,A+B]); assert A+B==len(T)
# traps
assert CH[0]==len([t for t in T if t==T[0]]) and CH[3]==len([t for t in T if t<180]) and CH[1]==A and CH[2]==B
assert min(a*20%360,360-a*20%360)==160   # first match is 160 deg from the top, "nowhere near the top"
# middle of a turn: some match has neither arrow at the top
assert any(a*t%360 and b*t%360 for t in T)
# variant
V=matches(60,40,240); assert len(V)==10 and V[0]==24 and V[-1]==240
said('variant',1,[60,40]); said('variant',2,[4]); said('variant-answer',1,[6,9,15]); assert (360//60,360//40)==(6,9)
said('variant-answer',2,[360,15,24,24]); said('variant-answer',3,[4,240,240,24]); said('variant-answer',4,[10])
said('variant-answer',5,[240//60,240//40,4,6,10])
# before the pause no drawn angle near the first match: the start pose has both arrows up only
unsaid(9,('sol1-count',4)); 
for sc in N['scenes']:
    if sc['id'] in('variant','try2','variant-answer'):
        for k,t in enumerate(sc['lines'],1): assert 10 not in nums(t) or sc['id']=='variant-answer' and k>=4,t
assert all(160*k%360 not in (90,230) for k in range(1,10))   # the generic poses in asked L1 are not real matches
print('OK 9 (E); variant 10')
