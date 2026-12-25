import json
def bank(f,i): return next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'))['questions'] if q['id']==i)
def vals(q): return [int(c.strip('\\() ')) for c in q['choices']]

from itertools import combinations
from fractions import Fraction as F
q=bank('amc_practice_amc8_counting_template','c1-301'); ch=vals(q)
C=lambda n,k: sum(1 for _ in combinations(range(n),k))
pairs=lambda n:n*(n-1)//2
trios=lambda n:n*(n-1)*(n-2)//6
fours=lambda n:n*(n-1)*(n-2)*(n-3)//24
for n in range(2,24): assert (C(n,2),C(n,3),C(n,4))==(pairs(n),trios(n),fours(n))
for n in range(2,2000):
    assert trios(n)*3==pairs(n)*(n-2) and fours(n)*4==trios(n)*(n-3)
sol=[n for n in range(2,2000) if trios(n)==5*pairs(n)]       # ratio (n-2)/3 rises with n, so it hits 5 once
assert sol==[17]==[ch[q['correct_index']]] and q['correct_index']==3 and ch==[7,15,16,17,18]
# tiny club of five: growing pairs makes each trio exactly 3 times
from collections import Counter
g=Counter(frozenset(p)|{x} for p in combinations(range(5),2) for x in range(5) if x not in p)
assert C(5,2)==10==5*4//2 and sum(g.values())==30 and set(g.values())=={3} and len(g)==10
assert pairs(17)==17*16//2==136 and 136*15//3==680==trios(17)==5*136
# traps as spoken
assert 5+2==ch[0] and pairs(7)==21 and trios(7)==35 and 35<2*21
slip=lambda take,div: [n for n in range(3,200) if F(n-take,div)==5]   # n minus `take`, over `div`, set to 5
assert [slip(2,1),slip(0,3),slip(1,3),slip(2,3),slip(3,3)]==[[c] for c in ch] and ch[1]==17-2
from itertools import permutations
assert len(list(permutations('BCD')))==6 and F(6,2)==3
g4=Counter(frozenset(t)|{x} for t in combinations(range(11),3) for x in range(11) if x not in t)
assert set(g4.values())=={4} and len(g4)==330==2*165==2*C(11,3)
v=[n for n in range(3,2000) if fours(n)==2*trios(n)]
assert v==[11] and 11-3==8==4*2
print('OK 17, variant 11')
