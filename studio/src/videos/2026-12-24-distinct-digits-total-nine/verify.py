"""amc_practice_amc8_counting_template:c1-128: four different digits, sum 9. Choices 18,24,36,54,72; index 3."""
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

CH=[18,24,36,54,72]; ci=3
def solve(k,s):
    S=[c for c in combinations(range(10),k) if sum(c)==s]
    P=[p for c in S for p in permutations(c)]
    return S,P,[p for p in P if p[0]!=0]
S,P,A=solve(4,9)
assert len([n for n in F if len(set(str(n)))==4 and sum(digs(n))==9])==len(A)==CH[ci]==54
assert S==[(0,1,2,6),(0,1,3,5),(0,2,3,4)]
for c in S:                                        # spoken list derived from the sets
    x,y,b=c[1:]
    said(f"Biggest digit {W[b]}: the other two add to {W[9-b]}. {W[x].capitalize()} and {W[y]}.")
    assert sum(p[0]!=0 for p in permutations(c))==18==3*3*2*1 and sum(p[0]==0 for p in permutations(c))==6
assert 1+2+3+4==10 and 9-7==2<1+2 and 3+2+1==6<9
assert 2+2+4+1==9
assert len(P)==72==3*24 and (0,1,2,6) in P and 72-18==54 and 3*6==18 and 3*18==54
# traps
assert CH[0]==18 and CH[2]==2*18 and CH[1]==24 and CH[4]==len(P)
# variant
S5,P5,B=solve(5,12)
assert S5==[(0,1,2,3,6),(0,1,2,4,5)] and 1+2+3+4+5==15
for c in S5: said(sp(c[1:]))
assert min(sum(c) for c in combinations(range(1,10),4) if c[:2]!=(1,2))==13==10+3>12   # raising the 1 or the 2 adds at least 3
assert 4*4*3*2*1==96 and len(B)==192==2*96
print("ok",len(A),"variant",len(B))
