"""c2-794: six in a line, front = index 0. Ana<Ben<Cal, Dan<Cal, Eve right behind Ana. 15, choice C (index 2)."""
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
C=[10,12,15,20,30]; K=['Ana','Ben','Cal','Dan','Eve','Fay']; P=list(permutations(K))
def ok(p,dan=True): i=p.index; return i('Ana')<i('Ben')<i('Cal') and (not dan or i('Dan')<i('Cal')) and i('Eve')==i('Ana')+1
good=[p for p in P if ok(p)]
assert len(good)==15==C[2]; hidden(15,['intro','question','asked','try1','sol1-glue','sol1-dan']); assert '15' not in N['sol1-fay']
# solution 1
noFay={tuple(x for x in p if x not in('Fay','Eve')) for p in good}
assert noFay=={('Dan','Ana','Ben','Cal'),('Ana','Dan','Ben','Cal'),('Ana','Ben','Dan','Cal')} # front of block, block-Ben, Ben-Cal
assert all(q[-1]=='Cal' for q in noFay)
for q in noFay: assert sum(tuple(x for x in p if x not in('Fay','Eve'))==q for p in good)==5
say('sol1-dan',3); say('sol1-fay',5,15)
# solution 2: pieces, block written as Ana
Q=[p for p in P if p.index('Eve')==p.index('Ana')+1]; assert len(Q)==120==f(5)
four=lambda p:[x for x in p if x not in('Eve','Fay')]
assert all(sum(four(p)[-1]==x for p in Q)==30 for x in('Ana','Ben','Cal','Dan'))
cal=[p for p in Q if four(p)[-1]=='Cal']; half=[p for p in cal if p.index('Ana')<p.index('Ben')]
assert len(cal)==30 and len(half)==15
say('sol2',120,30,15)
# traps
assert len([p for p in good if p[-1]=='Cal'])==12==C[1]==3*4
assert len([p for p in P if ok(p,False)])==20==C[3]==4*5
assert 2*5==10==C[0]
flip=[p for p in P if abs(p.index('Eve')-p.index('Ana'))==1 and max(p.index('Ana'),p.index('Eve'))<p.index('Ben')<p.index('Cal') and p.index('Dan')<p.index('Cal')]
assert len(flip)==30==C[4]
say('traps',12,4,3,20,10,30)
# variant
g=[p for p in permutations(['Lia','Max','Noa','Oz','Pam']) if p.index('Max')==p.index('Lia')+1 and p.index('Lia')<p.index('Oz') and p.index('Noa')<p.index('Oz')]
base={tuple(x for x in p if x not in('Max','Pam')) for p in g}
assert len(g)==8 and base=={('Lia','Noa','Oz'),('Noa','Lia','Oz')} and 2*4==8
say('variant-answer',3,2,4,8); hidden(8,['variant','try2'])
print('ok 15 C; variant 8')
