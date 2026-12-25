"""amc_practice_amc8_number_theory_template:c1-688: four odd digits, sum 10. Choices 10,15,20,24,35; index 2."""
import json,os
from itertools import product,permutations,combinations
from math import comb
L=[(s["id"],l) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"narration.json")))["scenes"] for l in s["lines"]]
T=" ".join(l for _,l in L)
def said(*x):
    for t in x: assert t in T,t
W="zero one two three four five six seven eight nine".split()
sp=lambda d,j=", ":j.join(W[int(c)] for c in d)   # digits as spoken
digs=lambda n:[int(c) for c in str(n)]
F=range(1000,10000)

CH=[10,15,20,24,35]; ci=2
O=(1,3,5,7,9)
A=[d for d in product(O,repeat=4) if sum(d)==10]; assert len(A)==CH[ci]==20
assert (7,1,1,1) in A and (1,7,1,1) in A
G={}
for d in A: G.setdefault(tuple(sorted(d,reverse=True)),[]).append(d)
assert {k:len(v) for k,v in G.items()}=={(7,1,1,1):4,(5,3,1,1):12,(3,3,3,1):4}
for k in G: assert sp(k).capitalize()+":" in T,k       # every group is named, with its orders
assert 4*3==12 and 4+12+4==20 and 10-9==1<3 and 4*1==4
# candies
C=[c for c in product(range(4),repeat=4) if sum(c)==3]
assert sorted(tuple(1+2*x for x in c) for c in C)==sorted(A)
assert (10-4)//2==3 and 1+2*3==7 and comb(6,3)==6*5*4//6==120//6==20
assert tuple(1+2*x for x in (1,0,2,0))==(3,1,5,1) and (3,1,5,1) in A
assert len({tuple(1+2*x for x in c) for c in C})==len(C)==20   # each sharing makes its own number
# traps
assert comb(7,3)==35==CH[4] and comb(6,2)==15==CH[1] and comb(2+3,3)==10==CH[0] and 4*3*2*1==24==CH[3]
assert min(sum(c) for c in combinations(O,4))==16 and all(len(set(d))<4 for d in A)
# variant: six odd digits, sum 12
B=[d for d in product(O,repeat=6) if sum(d)==12]
assert len(B)==56==comb(8,3)==8*7*6//6 and (12-6)//2==3 and max(map(max,B))==7 and 3+5==8
print("ok",len(A),"variant",len(B))
