"""Verify 2026-12-24-ends-in-two-or-five: answer, variant and every spoken number, derived."""
import json,os,sys
H=os.path.dirname(os.path.abspath(__file__)); R=H.split('/studio/')[0]
sys.path.insert(0,R+'/.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(H+'/narration.json')); CAP=N.get('captions',{})
SC={s['id']:[CAP.get(t) or tts.caption(t,True) for t in s['lines']] for s in N['scenes']}
def said(scene,line,text):
    """the caption of this line contains `text`, which is built from computed values"""
    assert str(text) in SC[scene][line-1],(scene,line,text,SC[scene][line-1])
def lst(v,last=' and '): v=list(map(str,v)); return ', '.join(v[:-1])+last+v[-1]
def bank(q):
    b,i=q.split(':')
    return next(x for x in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{b}.json'))['questions'] if x['id']==i)
def nums(q): return [int(c.strip('\\()')) for c in q['choices']]
def hidden(ans,ok,var):
    """no spoken answer before its reveal, outside the read-out of the choices"""
    import re
    for sid,ls in SC.items():
        if sid in ok: break
        for t in ls:
            if 'Is it' in t: continue
            assert not re.search(rf'(?<!\d){ans}(?!\d)',t) or t in var,(sid,t)
from math import prod
Q=bank('amc_practice_amc8_number_theory_template:c1-627'); C=nums(Q)
def val(n,p):
    k=0
    while n%p==0: n//=p; k+=1
    return k
def zeros(n): s=str(n); return len(s)-len(s.rstrip('0'))
A=[n for n in range(1,101) if n%10 in(2,5)]; assert len(A)==20; said('intro',1,20)
assert zeros(prod(A))==C[Q['correct_index']]==12
for n in(2,5,42,95): assert n in A
for n in(7,20,50): assert n not in A
hidden(12,['sol1-twos'],[])
f=[n for n in A if n%10==5]; t=[n for n in A if n%10==2]
said('sol1-fives',4,', '.join(map(str,f[:3]))); assert f[-1]==95 and len(f)==10 and not any(n%5==0 for n in t)
assert [n for n in A if n%25==0]==[25,75] and val(25,5)==val(75,5)==2 and 75==3*5*5
assert sum(val(n,5) for n in A)==10+2
assert len(t)==10 and all(val(n,2)>=1 for n in t) and 32==2**5 and 10+(val(32,2)-1)==14<=sum(val(n,2) for n in A)
# solution 2: neighbours
P=list(zip(t,f)); assert P[0]==(2,5) and P[1]==(12,15) and P[-1]==(92,95) and len(P)==10 and all(b-a==3 for a,b in P)
assert [b for a,b in P if val(b,5)>1]==[25,75] and val(32,2)-1==4>=2
# traps
assert C[0]==len(f)==10 and C[1]==10+1
extra=sum(val(n,2)-1 for n in t); assert extra==9 and 10+extra==C[3]==19 and all(n%2 for n in f)
assert C[4]==len(A)+2==22
# variant
B=[n for n in range(1,51) if n%10 in(4,5)]; assert zeros(prod(B))==6
f=[n for n in B if n%10==5]; t=[n for n in B if n%10==4]
said('variant-answer',1,lst(f)); said('variant-answer',3,lst(t)); assert len(f)==5 and sum(val(n,5) for n in B)==5+1
said('variant-answer',4,lst([val(n,2) for n in t])); assert sum(val(n,2) for n in t)==9
print('answer 12 (C), variant 6')
