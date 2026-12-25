"""c1-391: six in a line, Amy (0) not first, Bo (1) not last. 504, choice B (index 1)."""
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
C=[480,504,528,600,720]; P=list(permutations(range(6)))
A=[p for p in P if p[0]==0]; B=[p for p in P if p[-1]==1]; AB=[p for p in A if p[-1]==1]
good=[p for p in P if p[0]!=0 and p[-1]!=1]
assert len(good)==504==C[1]
hidden(504,['intro','question','asked','try1','sol1-all','sol1-bad','sol1-both'])
assert len(P)==720==f(6) and len(A)==len(B)==120==f(5) and len(AB)==24==f(4)
assert 720-120-120+24==504
say('sol1-all',720); say('sol1-bad',120); say('sol1-both',24); say('sol1-total',720,120,24,504)
# solution 2, by Amy's place
last=[p for p in good if p[5]==0]; mid=[p for p in good if p[5]!=0]
assert len(last)==120 and {p.index(0) for p in mid}=={1,2,3,4}
for a in range(1,5): # Bo has exactly 4 places, each with 24 fillings
    bo=[p.index(1) for p in mid if p.index(0)==a]; assert set(bo)==set(range(6))-{a,5} and len(set(bo))==4 and len(bo)==4*24
assert len(mid)==384==4*4*24 and 384+120==504
say('sol2',120,24,384,504)
# traps
assert len(P)-len(A)-len(B)==480==C[0]
one=[p for p in P if (p[0]==0)!=(p[-1]==1)]; assert len(one)==2*96 and 120-24==96 and 720-len(one)==528==C[2]
assert len(P)-len(A)==600==C[3] and any(p[-1]==1 for p in P if p[0]!=0) and len(P)==C[4]
say('traps',480,24,528,120,96,600,720)
# variant: cards 1..4
Q=list(permutations((1,2,3,4))); g=[q for q in Q if q[0]!=1 and q[-1]!=4]
a=[q for q in Q if q[0]==1]; b=[q for q in Q if q[-1]==4]; ab=[q for q in a if q in b]
assert (len(Q),len(a),len(b),len(ab),len(g))==(24,6,6,2,14)
say('variant-answer',24,6,2,14); hidden(14,['variant','try2'])
print('ok 504 B; variant 14')
