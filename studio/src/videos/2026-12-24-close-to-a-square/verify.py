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
CHOICES=[42,44,46,48,50]
SQ=[k*k for k in range(40)]
near=lambda n,d:any(abs(n-s)<=d for s in SQ)
N=[n for n in range(1,101) if near(n,2)]; A=len(N); assert A==44
bank('amc_practice_amc8_arithmetic_template:c1-689',A); before(A,'sol1-end')
assert near(23,2) and near(25,2) and not near(22,2) and 25-22==3 and 22-16==6
ten=[s for s in SQ if 1<=s<=100]; assert len(ten)==10
said('sol1-squares',', '.join(map(w,ten[:5]))+', '+', '.join(map(w,ten[5:9]))+' and '+w(100))
assert [n for n in range(1,101) if n<=2]==[1,2] and 121-2==119
assert N[:11]==list(range(1,12)) and not near(12,2) and N[-3:]==[98,99,100]
mid=[s for s in ten if 16<=s<=81]; assert len(mid)==6 and all(b-a>=9 for a,b in zip(mid,mid[1:]+[100]))
assert len([n for n in N if 14<=n<=83])==30==5*len(mid); said('sol1-middle',', '.join(map(w,mid))+': six groups of five make thirty')
gaps=[]
for n in range(1,101):
    if not near(n,2):
        if gaps and gaps[-1][-1]==n-1: gaps[-1].append(n)
        else: gaps.append([n])
g=[len(x) for x in gaps]; assert g==[2,4,6,8,10,12,14] and sum(g)==56 and 100-56==A
assert gaps[0]==[12,13] and (gaps[1][0],gaps[1][-1])==(19,22) and (gaps[2][0],gaps[2][-1])==(28,33) and (gaps[-1][0],gaps[-1][-1])==(84,97)
said('sol2-gaps','twelve and thirteen'); said('sol2-gaps',f'{w(19)} to {w(22)}'); said('sol2-gaps',f'{w(28)} to {w(33)}'); said('sol2-gaps',f'{w(84)} to {w(97)}')
said('sol2-sum',' plus '.join(map(w,g))+' is '+w(56)); said('sol2-sum',f'minus {w(56)} is {w(A)}')
# traps
multi=[s+d for s in ten for d in range(-2,3)]
dup={n for n in multi if multi.count(n)>1}; assert dup=={2,3}
t={'e':len(multi),'d':len(set(multi)),'c':len([n for n in set(multi) if n>=1]),'a':len([n for n in set(multi)-dup if 1<=n<=100])}
assert t=={'e':50,'d':48,'c':46,'a':42}
for k,v in t.items(): assert CHOICES['abcde'.index(k)]==v; said('traps',f'choice {k}, {w(v)},')
# variant
M=[n for n in range(1,121) if near(n,3)]; V=len(M); assert V==64 and V not in CHOICES and V in SQ
assert M[:19]==list(range(1,20)) and not near(20,3) and M[-3:]==[118,119,120] and len([n for n in M if 22<=n<=103])==42==6*7 and 19+42+3==V
said('variant-answer',w(V)+' numbers'); assert w(V) not in S['variant']+S['try2']
print('OK',A,V)
