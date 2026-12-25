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
CHOICES=[100,125,128,131,872]
def solve(N,m):
    s={k*k for k in range(1,N) if k*k<=N}; t=set(range(m,N+1,m)); return s,t
s,t=solve(1000,10); A=len(s|t); assert A==128
bank('amc_practice_amc8_counting_template:c1-428',A); before(A,'sol1-answer')
assert 49 in s and 70 in t and 100 in s&t
assert len(s)==31 and 31*31==961 and 32*32==1024 and len(t)==100 and sorted(s&t)==[100,400,900]
said('sol1-squares',f'{w(31)} times {w(31)} is {w(961)}. {w(32)} times {w(32)} is {w(1024)}'); said('sol1-both',f'{w(100)}, {w(400)} and {w(900)}')
seen=list(dict.fromkeys(d*d%10 for d in range(1,10))); assert seen==[1,4,9,6,5]; said('sol1-both','one, four, nine, six or five')
r=[k for k in range(1,32) if k%10]; assert len(r)==28==len(s-t) and 100+28==A
said('sol2-piles','leaves '+w(28)); said('sol2-piles',f'plus {w(28)} is {w(A)}'); said('sol1-answer',w(A)+' numbers')
trap={'a':len(t),'d':len(s)+len(t),'b':len(s)+len(t)-2*len(s&t),'e':1000-A}
for k,v in trap.items(): assert CHOICES['abcde'.index(k)]==v; said('traps',f'choice {k}, {w(v)},')
s,t=solve(500,7); V=len(s|t); assert V==90 and V not in CHOICES
assert len(s)==22 and 22*22==484 and 23*23>500 and len(t)==71 and 7*71==497 and sorted(s&t)==[49,196,441]==[7**2,14**2,21**2]
said('variant-answer',f'is {w(484)}'); said('variant-answer',f'seven times {w(71)} is {w(497)}'); said('variant-answer',f'{w(22)} plus {w(71)}, minus those three')
said('variant-answer',w(V)+' numbers'); before(V,'variant-answer')
assert [n for n in range(1,13) if n in s]==[1,4,9]  # recap: clock
print('OK',A,V)
