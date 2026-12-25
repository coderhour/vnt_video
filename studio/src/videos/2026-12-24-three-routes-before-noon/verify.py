"""Verify 2026-12-24-three-routes-before-noon (number theory c1-376): list every minute of the morning."""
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

def run(P,end):
    """minutes 0<t<end: moments with >=2 buses, moments with all three, and the three pair lists"""
    T=range(1,end); at=lambda t:sum(t%p==0 for p in P)
    pairs=[[t for t in T if t%P[i]==0==t%P[j]] for i,j in((0,1),(0,2),(1,2))]
    return [t for t in T if at(t)>=2],[t for t in T if at(t)==3],pairs
CH=[13,15,16,17,18]; P=(12,18,30); G,A,L=run(P,360); assert len(G)==15==CH[1] and A==[180]
said('question',2,[3,7,9]); said('question',3,[3,12,7,18,9,30]); said('question',6,CH)
assert 2*2*3*3*5==180==next(t for t in range(1,999) if all(t%p==0 for p in P)); assert (2*2*3,2*3*3,2*3*5)==P
said('sol1-lcm',4,[2,2,3,3,5,180,3])
g,a,l=run(P,180); assert a==[] and len(g)==sum(map(len,l))==7 and run(P,361)[1]==[180,360]
said('sol1-block',1,[l[0][0]]); said('sol1-block',2,l[0]+[len(l[0])]); said('sol1-block',3,[60]+l[1]+[len(l[1])]); said('sol1-block',4,[90]+l[2]+[1])
said('sol1-block',5,[len(x) for x in l]+[len(g)]); assert [t-180 for t in G if t>180]==g and 7+7+1==15
said('sol1-total',2,[7,7]); said('sol1-total',3,[15])
said('sol2',1,[360]); said('sol2',2,[36,len(L[0]),L[0][-1]]); assert L[0][-1]+36==360
said('sol2',3,[60,len(L[1]),90,len(L[2])]); said('sol2',4,[9,5,3,17,180]); assert [len(x) for x in L]==[9,5,3] and all(180 in x for x in L)
said('sol2',6,[17,2,15])
# traps
s=sum(map(len,L)); assert s==CH[3] and s-1==CH[2]
noon=sum(360//p for p in(36,60,90)); assert noon==20 and noon-2==CH[4]; assert noon==s+3; said('traps',3,[18,17,3,2])
assert s-2-2==CH[0]; said('traps',4,[13]); said('traps',1,[17]); said('traps',2,[16])
# variant
g,a,l=run((10,15,20),180); assert len(g)==11 and a==[60,120] and [len(x) for x in l]==[5,8,2] and sum(map(len,l))-4==11
said('variant',1,[10,15,20,7]); said('variant',2,[7,10]); said('variant-answer',1,[3,180,60]+[7+m//60 for m in a]); assert (10-7)*60==180; said('variant-answer',2,[10,15,30,5,180]); said('variant-answer',3,[10,20,20,8,15,20,60,2]); said('variant-answer',4,[5,8,2,15]); said('variant-answer',5,[2,15,4]); said('variant-answer',6,[11])
assert 6+A[0]/60==9 and 6+360/60==12            # minute 180 is 9:00, minute 360 is noon
assert not set(run(P,180)[2][0])&set(run(P,180)[2][1]) and run(P,180)[1]==[]
unsaid(15,('sol1-total',3))
for sc in N['scenes']:                          # variant answer never spoken before its reveal
    for k,t in enumerate(sc['lines'],1): assert 11 not in nums(t) or (sc['id'],k)==('variant-answer',6),t
print('OK 15 (B); variant 11')
