"""Verify 2026-12-24-street-routes-three-turns (counting c1-467): list every path on the grid and count its turns."""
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

from itertools import combinations
def paths(w,h,k):
    out=[]
    for c in combinations(range(w+h),w):
        p=''.join('R' if i in c else 'U' for i in range(w+h))
        if sum(a!=b for a,b in zip(p,p[1:]))==k: out.append(p)
    return out
CH=[6,8,12,18,24]; P=paths(4,3,3); assert len(P)==12==CH[2]
said('question',1,[4,3]); said('question',5,CH); said('asked',1,[7,4,3]); assert all(p.count('R')==4 and p.count('U')==3 for p in P)
runs=lambda p:[(m[0],len(m)) for m in re.findall('R+|U+',p)]
assert all(len(runs(p))==4 for p in P); pat={''.join(c for c,_ in runs(p)) for p in P}; assert pat=={'RURU','URUR'}
R=[p for p in P if p[0]=='R']; U=[p for p in P if p[0]=='U']; assert len(R)==len(U)==6
rs=sorted({(runs(p)[0][1],runs(p)[2][1]) for p in R}); us=sorted({(runs(p)[1][1],runs(p)[3][1]) for p in R})
assert rs==[(1,3),(2,2),(3,1)] and us==[(1,2),(2,1)]
said('sol1-cuts',3,[x for t in rs for x in t]); said('sol1-cuts',4,[3,2,2]+[x for t in us for x in t]); said('sol1-cuts',5,[len(rs),len(us),len(R)])
# starting up: the same splits, the other way round
assert sorted({(runs(p)[1][1],runs(p)[3][1]) for p in U})==rs and sorted({(runs(p)[0][1],runs(p)[2][1]) for p in U})==us
said('sol1-flip',3,[6,6])
# solution 2: the middle corner hits each inside dot exactly once per starting direction
def mid(p):
    r=runs(p); q=r[0][0]*r[0][1]+r[1][0]*r[1][1]; return q.count('R'),q.count('U')
ins=[(x,y) for x in range(1,4) for y in range(1,3)]; assert len(ins)==6 and sorted(map(mid,R))==sorted(map(mid,U))==ins
said('sol2',4,[3,2,6]); said('sol2',6,[2,6,12])
# traps: spoken results
assert CH[0]==len(R) and CH[1]-len(R)==2 and CH[3]==3*3*2==len(paths(4,4,3)) and CH[4]==4*3*2
for k,c in((1,6),(2,8),(3,18),(4,24)): said('traps',k,[c])
V=paths(6,4,3); assert len(V)==30==5*3*2; said('variant',1,[6,4,3]); said('variant-answer',1,[6,5,5]); said('variant-answer',2,[4,3,3]); said('variant-answer',3,[5,3,15,15]); said('variant-answer',5,[30])
# the sample path of the brief
assert 'RRURRUU' in P
unsaid(12,('sol1-flip',4))
for sc in N['scenes']:
    for k,t in enumerate(sc['lines'],1): assert 30 not in nums(t) or (sc['id'],k)==('variant-answer',5),t
# the sample path's middle corner (brief: (2,1)), and its turns
assert mid('RRURRUU')==(2,1)
print('OK 12 (C); variant 30')
