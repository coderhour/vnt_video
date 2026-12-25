"""Verify 2026-12-24-faster-runner-one-lap (arithmetic c1-434): solve for both speeds, then simulate meetings and passes."""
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
def solve(same,opp):
    """search lap times on a 1/12-minute grid: every pair (fast,slow) that meets every `opp` and passes every `same` minutes"""
    sol=[]
    for i in range(1,12*40):
        f=F(12,i)                              # laps per minute if a lap takes i/12 minutes
        g=F(1,opp)-f                           # the partner speed that makes them meet every `opp` minutes
        if 0<g<f and 1/(f-g)==same: sol.append((1/f,1/g))
    return sol
CH=[4,5,6,8,9]; S=solve(15,3); assert S==[(5,F(15,2))] and CH[1]==5
f,g=F(1,5),F(2,15)
# simulate positions: opposite meetings and same-way passes, first one at 3 and at 15 minutes
assert (f+g)*3==1 and (f-g)*15==1
said('question',3,[15]); said('question',4,[3]); said('question',6,CH)
tot=(f+g)*15; assert (tot,f*15,g*15)==(5,3,2) and (f-g)*15==1
said('sol1-opposite',3,[3,15,15//3,5]); said('sol1-split',1,[15,5]); assert (tot-1)/2==2
said('sol1-split',2,[4,2]); said('sol1-split',3,[3,2]); said('sol1-split',4,[3,15,15,3]); said('sol1-split',5,[15//3])
assert F(1,3)==F(5,15) and F(1,3)+F(1,15)==F(6,15)==2*f and F(6,15)/2==F(3,15)==F(1,5)
said('sol2',2,[3,1,3]); said('sol2',3,[15,1,15]); said('sol2',5,[1,3,5,15,1,15,6,15]); said('sol2',6,[3,15,1,5,5])
# traps: share of a lap in 3 minutes for each wrong lap time
sh={c:F(3,c) for c in CH}; assert sh[5]>F(1,2) and [c for c in CH if sh[c]<=F(1,2)]==[6,8,9]
assert sh[6]==F(1,2) and (15+3)//2==9 and sh[9]==F(1,3) and sh[8]==F(3,8) and sh[4]==F(3,4)
said('traps',2,[6]); said('traps',3,[9,15,3]); said('traps',4,[8,3,8,3]); said('traps',5,[4,3,4,1,4])
assert sh[4]-(1-sh[4])==F(1,2) and (sh[4]-(1-sh[4]))*5==F(5,2); said('traps',6,[3,15])
# variant
V=solve(18,6); assert V==[(9,18)]; assert (F(1,9)+F(1,18))*18==3 and F(18,9)==2 and F(18,18)==1
said('variant',1,[18]); said('variant',2,[6]); said('variant-answer',1,[18,3,6,3]); said('variant-answer',2,[2]); said('variant-answer',3,[2,18]); said('variant-answer',4,[9]); said('variant-answer',5,[18,6,3])
# the pre-pause picture: equal direction arrows; meeting mark is not drawn
said('sol1-same',2,[15,1]); assert 15*(f-g)==1
# before the reveal, 5 is only ever a number of laps ("five laps") or "five times as long"
for sc in N['scenes'][:N['scenes'].index(next(s for s in N['scenes'] if s['id']=='sol2'))]:
    for t in sc['lines']:
        if sc['id']!='question' and 'Choice B' not in t: assert not re.search(r'\bfive\b(?! laps| times as long)',t),t
print('OK 5 (B); variant 9')
