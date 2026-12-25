"""Verify 2026-12-24-zoe-books-on-sale: answer, variant and every spoken number, derived."""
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
from fractions import Fraction as F
Q=bank('amc_practice_amc8_mixed_template:c1-058'); C=nums(Q)
def solve(spent,pay,more): return [m for m in range(1,2000) if F(m)*spent/pay==m+more]
s=solve(F(3,4),F(3,5),12); assert s==[C[Q['correct_index']]]==[48]
m=48; paid=F(3,4)*m; reg=paid/F(3,5); assert paid==36 and reg==60 and reg-m==12 and F(60,100)*reg==paid and F(60,100)==F(3,5)
hidden(48,['sol1-reveal'],[])
assert F(m,4)==F(reg,5)==12 and 4*12==m            # money parts = price parts
said('sol1-check',1,f'3/4 of ${m} is ${paid}'); said('sol1-check',2,f'The regular price is ${reg}')
# solution 2: 20*(3/4)m = 20*(3/5)(m+12)
assert 20*F(3,4)==15 and 20*F(3,5)==12 and 12*12==144 and F(144,15-12)==48
# traps
assert C[1]==paid and C[3]==reg and F(40,100)*C[0]==12 and C[0]==30 and F(3,4)*C[4]==reg and C[4]==80
# variant
assert solve(F(2,3),F(1,2),14)==[42]; v=42; paid=F(2,3)*v; assert paid*2==v+14 and F(v,3)==F(paid*2,4)==14 and 3*14==42
# the pre-pause figure must not give the ratio away: drawn widths (px), money bar and price bar
MONEY,PRICE=900,1000; assert abs(F(12*MONEY,PRICE-MONEY)-48)>=48 and min(C,key=lambda c:abs(c-F(12*MONEY,PRICE-MONEY)))!=48
print('answer 48 (C), variant 42')
