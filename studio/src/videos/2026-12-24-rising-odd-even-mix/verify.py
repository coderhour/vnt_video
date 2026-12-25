"""amc_practice_amc8_counting_template:c1-699: rising digits, at least one odd and one even. Choices 115,120,121,125,126; index 1."""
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

CH=[115,120,121,125,126]; ci=1
def solve(k):
    R=[n for n in range(10**(k-1),10**k) if all(a<b for a,b in zip(digs(n),digs(n)[1:]))]
    o=[n for n in R if all(d%2 for d in digs(n))]; e=[n for n in R if all(d%2==0 for d in digs(n))]
    return R,o,e,[n for n in R if n not in o and n not in e]
R,o,e,A=solve(4)
assert len(A)==CH[ci]==120 and len(R)==126 and len(o)==5 and e==[2468] and not set(o)&set(e)
assert 2569 in A and 1359 in o and all("0" not in str(n) for n in R)
assert sorted((8,3,6,1))==[1,3,6,8]
assert 9*8*7*6==3024 and 3024//24==126 and 4*3*2*1==24
by={k:sum(sum(d%2 for d in digs(n))==k for n in A) for k in (1,2,3)}
assert by=={1:20,2:60,3:40} and comb(5,2)==4+3+2+1==10 and comb(4,2)==3+2+1==6 and 5*4==20 and 10*6==60 and 10*4==40
assert set(by)=={sum(d%2 for d in digs(n)) for n in A} and sum(by.values())==120   # a mix has 1, 2 or 3 odds, nothing else
assert all(len([p for p in permutations(c) if list(p)==sorted(p)])==1 for c in combinations(range(1,10),4)) and len(list(combinations(range(1,10),4)))==len(R)
# traps
assert 126-1-2*5==115==CH[0] and 126-5==121==CH[2] and 126-1==125==CH[3] and 126==CH[4]
# variant
R3,o3,e3,B=solve(3)
assert len(R3)==84==9*8*7//6 and len(o3)==10 and len(e3)==4 and len(B)==70==84-14
print("ok",len(A),"variant",len(B))
