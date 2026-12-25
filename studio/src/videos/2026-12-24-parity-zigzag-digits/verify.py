"""amc_practice_amc8_counting_template:c1-115: alternating odd/even digits. Choices 625,1000,1125,1250,1500; index 2."""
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

CH=[625,1000,1125,1250,1500]; ci=2
alt=lambda d:all((a+b)%2 for a,b in zip(d,d[1:]))
A=[n for n in F if alt(digs(n))]; assert len(A)==CH[ci]==1125
assert alt([3,4,7,0]) and alt([3,4,3,4])
odd=[n for n in A if digs(n)[0]%2]; even=[n for n in A if digs(n)[0]%2==0]
assert len(odd)==5**4==625==CH[0] and len(even)==4*5**3==500 and 625+500==1125
said(", ".join(W[1:9:2])+" and nine", ", ".join(W[0:8:2])+" and eight")
# digit by digit: 9 firsts, then exactly 5 next digits whatever came before
assert all(sum((a+b)%2 for b in range(10))==5 for a in range(10)) and 9*125==1125==9*5*5*5
# traps
assert 4721 in even and 4721 not in odd
withzero=[d for d in product(range(10),repeat=4) if alt(d)]
lead=[d for d in withzero if d[0]==0]
assert len(withzero)==2*625==1250==CH[3] and (0,3,4,7) in lead and len(lead)==125 and 1250-125==1125
assert 2*4*5**3==1000==CH[1] and len([n for n in odd if digs(n)[0]!=9])+len(even)==1000   # four first digits in both patterns
assert CH[4]>len(withzero)
# variant
B=[n for n in range(100,1000) if alt(digs(n))]
assert len(B)==225==125+100==9*25 and sum(digs(n)[0]%2 for n in B)==125
print("ok",len(A),"variant",len(B))
