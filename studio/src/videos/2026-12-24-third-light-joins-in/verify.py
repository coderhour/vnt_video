"""Verify 2026-12-24-third-light-joins-in: answer, variant and every spoken number, derived."""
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
Q=bank('amc_practice_amc8_number_theory_template:c1-375'); C=nums(Q)
def first(ps):
    t=1
    while any(t%p for p in ps): t+=1
    return t
def good(a,b,hi): T=first([a,b]); return [n for n in range(1,hi+1) if first([a,b,n])==T]
div=lambda m:[d for d in range(1,m+1) if m%d==0]
assert first([8,20])==40
g=good(8,20,50); assert g==div(40)==[1,2,4,5,8,10,20,40] and len(g)==C[Q['correct_index']]==8
hidden(8,['sol1-list'],[SC['question'][1]])
said('sol1-test',3,', '.join(str(5*k) for k in(1,2,3))); assert 40%5==0
said('sol1-test',4,'36, then 42'); assert 36%6==42%6==0 and 36<40<42
pairs=[(d,40//d) for d in div(40) if d*d<40]
said('sol1-list',1,', '.join(f'{a} × {b}' for a,b in pairs)); assert len(pairs)==4
assert [n for n in range(1,8) if 40%n]==[3,6,7]; assert all(n not in g for n in range(41,51))
assert 40==2*2*2*5 and sorted(2**i*5**k for i in range(4) for k in range(2))==g
# traps
assert len(div(8))==C[0]==4 and len(div(20))==C[1]==6
said('traps',1,lst(div(8))); said('traps',2,lst(div(20)))
assert C[3]==len(g)+1 and C[4]==40 and 6 not in g
# variant
assert first([10,25])==50
v=good(10,25,40); assert v==[1,2,5,10,25] and len(v)==5 and len(div(50))==6 and set(div(50))-set(v)=={50}
said('variant-answer',2,'1 × 50, 2 × 25, and 5 × 10')
assert [n for n in range(1,8) if 50%n]==[3,4,6,7] and 7*7<50<8*8
said('variant-answer',3,'3, 4, 6 and 7')
print('answer 8 (C), variant 5')
