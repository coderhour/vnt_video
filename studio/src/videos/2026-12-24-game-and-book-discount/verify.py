"""Verify 2026-12-24-game-and-book-discount: answer, variant and every spoken number, derived."""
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
Q=bank('amc_practice_amc8_arithmetic_template:c1-250'); C=nums(Q)
whole=lambda price,p:(F(price)*(100-p)/100).denominator==1
def good(prices,hi=99): return [p for p in range(1,hi+1) if all(whole(x,p) for x in prices)]
g=good([40,65]); assert g==[20,40,60,80] and len(g)==C[Q['correct_index']]==4
hidden(4,['sol1-reveal'],[])
# solution 1
for p in range(1,100):
    assert F(40*p,100)==F(2*p,5) and F(65*p,100)==F(13*p,20)
    assert whole(40,p)==(p%5==0) and whole(65,p)==(p%20==0)
said('sol1-reveal',1,', '.join(map(str,g))); assert g[-1]+20==100>99
said('sol1-reveal',4,f'The game drops ${40*20//100}, to ${40-8}. The book drops ${65*20//100}, to ${65-13}.')
from math import gcd
assert gcd(2,5)==gcd(13,20)==gcd(3,25)==1
# solution 2
said('sol2',2,', '.join(str(40*k) for k in range(1,6))+' cents'); assert [k for k in range(1,6) if 40*k%100==0]==[5]
j=[65*5*k for k in range(1,5)]; assert j==[325,650,975,1300]
assert F(65,100)*100==65 and 5*65==j[0]  # the working shown in sol2 L3
said('sol2',3,f'${j[0]/100:.2f}'); said('sol2',4,f'${j[1]/100:.2f}'); said('sol2',4,f'${j[2]/100:.2f}'); said('sol2',4,f'${j[3]//100}')
assert [k for k in range(1,20) if 65*5*k%100==0]==[4,8,12,16]
said('sol2',6,lst(g))
# traps
only=good([40]); assert len(only)==C[3]==19 and only[-1]==95
assert F(65)*95/100==F(6175,100); said('traps',2,'$61.75')
assert len(good([40,65],100))==C[2]==5; assert g[1]-g[0]==C[4]==20; assert g[0]==20 and C[0]==1
# variant
v=good([80,12]); assert v==[25,50,75] and len(v)==3
for p in range(1,100): assert F(80*p,100)==F(4*p,5) and F(12*p,100)==F(3*p,25)
said('variant-answer',4,', '.join(map(str,v)))
print('answer 4 (B), variant 3')
