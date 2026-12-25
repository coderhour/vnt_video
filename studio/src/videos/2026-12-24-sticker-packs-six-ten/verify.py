"""Verify 2026-12-24-sticker-packs-six-ten: answer, variant and every spoken number, derived."""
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
Q=bank('amc_practice_amc8_mock_test_template:c2-044'); C=nums(Q)
def can(a,b,hi): return {a*i+b*j for i in range(hi//a+1) for j in range(hi//b+1)}
def miss(a,b,hi): c=can(a,b,hi); return [n for n in range(1,hi+1) if n not in c]
M=miss(6,10,60); assert len(M)==C[Q['correct_index']]==34
hidden(34,['sol1-reveal'],[])
assert 16 not in M and 7 in M and 6<7<min(10,2*6)
odd=[n for n in M if n%2]; ev=[n for n in M if n%2==0]
assert len(odd)==30==len(range(1,61,2)); assert ev==[2,4,8,14]
said('sol1-reveal',1,lst(ev)); said('traps',2,lst(ev))
assert (8-6,14-10,14-6,14-12)==(2,4,8,2)
assert 16==10+6 and 18==3*6 and 20==2*10; said('sol1-even',6,', '.join(str(n+6) for n in(16,18,20)))
assert not [n for n in range(16,61,2) if n in M]
# solution 2
L=[[n for n in range(10*j,61,6) if n] for j in range(3)]; assert list(map(len,L))==[10,9,7]
said('sol2',2,L[0][-1]); said('sol2',3,f'{L[1][0]}, {L[1][1]}, and so on, up to {L[1][-1]}'); said('sol2',4,f'{L[2][0]}, {L[2][1]}, and so on, up to {L[2][-1]}')
assert set(sum(L,[]))==can(6,10,60)&set(range(1,61)) and len(set(sum(L,[])))==26==60-34 and 3*10==5*6
assert [{n%6 for n in l} for l in L]==[{0},{4},{2}]
# traps
assert C[0]==len(ev) and C[1]==len(odd) and C[2]==30+3 and C[4]==34+2 and not {6,10,12}&set(M)
# variant
V=miss(6,9,30); assert len(V)==21 and [n for n in V if n%3==0]==[3] and len(range(3,31,3))==10 and len([n for n in V if n%3])==20
print('answer 34 (D), variant 21')
