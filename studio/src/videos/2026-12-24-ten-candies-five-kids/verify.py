"""c1-610: 5 kids share 10 identical candies, each 1..3. 51, choice B (index 1)."""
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
from collections import Counter
C=[31,51,66,76,126]
G=[t for t in product((1,2,3),repeat=5) if sum(t)==10]; assert len(G)==51==C[1]
hidden(51,['intro','question','asked','try1','sol1-list','sol2-dividers'])
L=Counter(tuple(sorted(t,reverse=True)) for t in G)
assert L=={(2,)*5:1,(3,2,2,2,1):20,(3,3,2,1,1):30}
assert all(t.count(3)==t.count(1) for t in G) and 3+3>5       # each three balanced by a one; 3 threes + 3 ones = 6 kids
for s in L:
    if len(set(s))>1: say('sol1-list',', '.join(map(w,s))); say('sol1-orders',', '.join(map(w,s)))
assert 5*4==20 and 4*3//2==6==comb(4,2) and 5*6==30 and 1+20+30==51
say('sol1-orders',20,6,30,51)
# solution 2
E=[t for t in product(range(6),repeat=5) if sum(t)==5]; assert len(E)==126==comb(9,4)==9*8*7*6//24==C[4]
over=[t for t in E if t[0]>=3]; assert len(over)==15==comb(6,4)==6*5//2 and 5*15==75 and 126-75==51
assert not any(sum(x>=3 for x in t)>1 for t in E)
say('sol2-dividers',5,2,3,4,9,126); say('sol2-remove',3,4,2,6,15,75,5,126,51)
# traps
assert max(max(t) for t in E)+1==6
ex=[t for t in E if t[0]==3]; assert len(ex)==10 and sum(2 in t[1:] for t in ex)==4 and sum(2 not in t[1:] for t in ex)==6 and 126-5*10==76==C[3]==sum(3 not in t for t in E) and {t[0] for t in over}=={3,4,5}
assert 126-4*15==66==C[2] and 51-L[(3,2,2,2,1)]==31==C[0]
say('traps',126,6,76,10,50,66,15,31,20)
# variant: 4 kids, 8 candies, 1..3
H=Counter(tuple(sorted(t,reverse=True)) for t in product((1,2,3),repeat=4) if sum(t)==8)
assert H=={(2,)*4:1,(3,2,2,1):12,(3,3,1,1):6} and sum(H.values())==19
assert comb(7,3)-4*comb(4,3)==19
for s in H:
    if len(set(s))>1: say('variant-answer',', '.join(map(w,s)))
say('variant-answer',12,6,19); hidden(19,['variant','try2'])
print('ok 51 B; variant 19')
