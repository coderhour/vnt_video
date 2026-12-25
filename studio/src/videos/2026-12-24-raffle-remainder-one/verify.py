"""Brute-force checks for this video; every spoken number is derived here and looked up in narration.json."""
import json,os,re
from itertools import combinations
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+('-'+O[n%10] if n%10 else '')
    if n<1000: return O[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
    return w(n//1000)+' thousand'+(' '+w(n%1000) if n%1000 else '')
S={s['id']:' '.join(s['lines']).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))['scenes']}
def said(scene,phrase):
    """{n} in the phrase is already spelled out by the caller."""
    assert phrase.lower() in S[scene],(scene,phrase)
def bank(qid,correct):
    f,i=qid.split(':'); found=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('id')==i and 'prompt' in x: found.append(x)
            for v in x.values(): walk(v)
        elif isinstance(x,list):
            for v in x: walk(v)
    p=f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'
    assert os.path.exists(p)
    walk(json.load(open(p))); q,=found
    c=[int(re.sub(r'\D','',x)) for x in q['choices']]
    assert c==CHOICES and c[q['correct_index']]==correct,(c,correct)
def before(ans,reveal):
    """the answer is not spoken before its reveal scene"""
    for k,v in S.items():
        if k==reveal: break
        assert not re.search(r'\b'+w(ans)+r'\b(?! hundred)',v),(k,ans)
CHOICES=[55,57,67,72,84]
def solve(N,m,r,p,q):
    L=[n for n in range(1,N+1) if n%m==r]
    return L,[n for n in L if n%p==0],[n for n in L if n%q==0],[n for n in L if n%p==0 and n%q==0],[n for n in L if n%p and n%q]
L,F,G,X,W=solve(1000,12,1,5,7); A=len(W); assert A==57
bank('amc_practice_amc8_mock_test_template:c2-047',A); before(A,'sol1-repair')
assert 13 in W and 25 in F
step=lambda x:{b-a for a,b in zip(x,x[1:])}
assert L[:4]==[1,13,25,37] and L[-1]==997 and len(L)==84 and step(L)=={12}
said('sol1-list',', '.join(map(w,L[:4]))); said('sol1-list',f'{w(len(L)-1)} jumps of twelve land on {w(L[-1])}'); said('sol1-list',w(len(L))+' tickets')
assert step(F)=={60} and step(G)=={84} and step(X)=={420} and X[-1]+420>1000
said('sol1-remove',f'{w(F[0])}, {w(F[1])}, up to {w(F[-1])}. {w(len(F)-1)} jumps, so {w(len(F))} tickets')
said('sol1-remove',f'{w(G[0])}, {w(G[1])}, up to {w(G[-1])}. {w(len(G)-1)} jumps, so {w(len(G))} tickets')
assert X==[385,805]; said('sol1-repair','that seven divides: '+w(X[0])); said('sol1-repair',f'{w(420)} more: {w(X[1])}')
said('sol1-repair',f'{w(len(L))}, minus {w(len(F))}, minus {w(len(G))}, plus {w(len(X))}, is'); said('sol1-repair',w(A)+' winning')
for i,n in enumerate(L): assert (n%5==0)==(i%5==2) and (n%7==0)==(i%7==4)
for b in (L[:35],L[35:70]):
    assert (sum(n%5==0 for n in b),sum(n%7==0 for n in b),sum(n%35==0 for n in b),sum(n in W for n in b))==(7,5,1,24)
r=L[70:]; assert len(r)==14 and [n for n in r if n%5==0]==[865,925,985] and [n for n in r if n%7==0]==[889,973] and sum(n in W for n in r)==9
assert [i for i,n in enumerate(r,1) if n%5==0]==[3,8,13] and [i for i,n in enumerate(r,1) if n%7==0]==[5,12] and 14-3-2==9 and 60==5*12 and 84==7*12
said('sol2-rest','places three, eight and thirteen'); said('sol2-rest','places five and twelve')
assert 2*24==48; said('sol2-rest',f'{w(48)} plus nine is {w(A)}')
t=[len(L)-len(F)-len(G),A,len(L)-len(F),len(L)-len(G),len(L)]; assert t==CHOICES
for k,v in zip('acde',[t[0]]+t[2:]): said('traps',f'choice {k}, {w(v)},')
L,F,G,X,W=solve(300,9,2,4,5); V=len(W); assert V==21 and V not in CHOICES
assert (L[:3],L[-1],len(L),F[0],step(F),F[-1],len(F),G[0],step(G),G[-1],len(G),X)==([2,11,20],299,34,20,{36},272,8,20,{45},290,7,[20,200])
said('variant-answer',f'up to {w(299)}. {w(33)} jumps, so {w(34)} tickets'); said('variant-answer',f'{w(36)}, up to {w(272)}: eight tickets'); said('variant-answer',f'{w(45)}, up to {w(290)}: seven tickets')
said('variant-answer',w(V)+' winning'); before(V,'variant-answer')
print('OK',A,V)
