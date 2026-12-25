"""c2-320: seven in a row, Ali (0) left of Bea (1), Cam (2) not at an end. 1800, choice B (index 1)."""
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
C=[900,1800,2400,3600,5040]; P=list(permutations(range(7)))
cam=[p for p in P if p.index(2) not in(0,6)]; good=[p for p in cam if p.index(0)<p.index(1)]
assert len(P)==5040==f(7)==C[4] and len(cam)==3600==5*720==C[3] and len(good)==1800==C[1]
for s in ['intro','question','asked','try1','sol1-cam','sol1-swap']: assert 'eighteen hundred' not in N[s]
for c in range(1,6): assert sum(p[c]==2 for p in cam)==720 and sum(p[c]==2 for p in good)==360
def swap(p): return tuple({0:1,1:0}.get(x,x) for x in p)
S=set(good); assert all((p in S)!=(swap(p) in S) for p in cam)   # one good lineup in every swap pair
say('sol1-cam',7,5,6,720); say('sol1-swap',720,360); say('sol1-total',5,360,'eighteen hundred')
ali=[p for p in P if p.index(0)<p.index(1)]; assert len(ali)==2520
assert sum(p[0]==2 for p in ali)==360==sum(p[-1]==2 for p in ali) and 2520-720==1800
say('sol2',5040,2520,720,360,'eighteen hundred')
assert 1800//2==900==C[0] and 3*2400==2*3600 and C[2]==2400
say('traps','three thousand six hundred',720,5040,'nine hundred','two thousand four hundred','two thirds')
# variant: dictionary 2, blue 0, red 1
Q=[p for p in permutations(range(6)) if p.index(2) not in(0,5)]; g=[p for p in Q if p.index(0)<p.index(1)]
assert len(Q)==4*120 and len(g)==240==4*60
say('variant-answer',4,120,60,240); hidden(240,['variant','try2'])
print('ok 1800 B; variant 240')
