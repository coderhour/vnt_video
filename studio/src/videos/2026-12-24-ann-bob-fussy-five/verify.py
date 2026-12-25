"""c1-441: five in a line, Ann not first, Bob not last. 78, choice D (index 3)."""
import json,os,re
from itertools import permutations,product
from math import comb,factorial as f
N={s['id']:' '.join(s['lines']).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))['scenes']}
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return U[n]
    if n<100: return T[n//10]+('-'+U[n%10] if n%10 else '')
    if n<1000: return U[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
    return U[n//1000]+' thousand'+(' '+w(n%1000) if n%1000 else '')
def say(scene,*ns):
    """every derived number (or phrase) is really spoken in that scene, as whole words"""
    for n in ns:
        forms=[n] if isinstance(n,str) else [w(n)]+([U[n//100]+' hundred' if n//100<20 else w(n//100)+' hundred'] if isinstance(n,int) and n>=1000 and n%100==0 else [])
        assert any(re.search(r'(?<![\w-])'+re.escape(x)+r'(?![\w-])',N[scene]) for x in forms),(scene,n)
def hidden(ans,scenes):
    for s in scenes: assert w(ans) not in N[s],(s,ans)
C=[42,66,72,78,96]; K=['Ann','Bob','Cal','Dee','Eve']; P=list(permutations(K))
A=[p for p in P if p[0]=='Ann']; B=[p for p in P if p[-1]=='Bob']; AB=[p for p in A if p in B]
good=[p for p in P if p[0]!='Ann' and p[-1]!='Bob']
assert len(good)==78==C[3]; hidden(78,['intro','question','asked','try1','sol1-all','sol1-bad','sol1-both'])
assert (len(P),len(A),len(B),len(AB))==(120,24,24,6) and 120-24-24+6==78
assert {x for p in AB for x in p[1:4]}=={'Cal','Dee','Eve'}
say('sol1-all',120); say('sol1-bad',24); say('sol1-both',6); say('sol1-total',120,24,6,78)
# solution 2: ends before the middle
c1=[p for p in good if p[0]=='Bob']; c2=[p for p in good if p[0]!='Bob']
assert len(c1)==24 and {p[0] for p in c2}=={'Cal','Dee','Eve'}
for x in ('Cal','Dee','Eve'):
    L=[p[-1] for p in c2 if p[0]==x]; assert set(L)==set(K)-{'Bob',x} and len(L)==3*6
assert len(c2)==54==3*3*6 and 24+54==78
say('sol2',24,3,6,54,78)
# traps
assert 120-24-24==72==C[2] and 120-24-24-6==66==C[1] and 120-24==96==C[4] and any(p[-1]=='Bob' for p in P if p[0]!='Ann')
assert len(set(A)|set(B))==42==24+24-6==C[0]
say('traps',72,66,96,42,24,6)
# variant: 7 books, atlas (0) not first, comic (1) not last
n=a=b=ab=g=0
for p in permutations(range(7)):
    x=p[0]==0; y=p[-1]==1; n+=1; a+=x; b+=y; ab+=x and y; g+=not(x or y)
assert (n,a,b,ab,g)==(5040,720,720,120,3720) and n-a-b+ab==g
assert 6*5*4*3*2*1==a==b==720
say('variant-answer',5040,720,120,3720); hidden(3720,['variant','try2'])
print('ok 78 D; variant 3720')
