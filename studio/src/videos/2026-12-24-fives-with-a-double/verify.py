"""amc_practice_amc8_counting_template:c1-401: four-digit multiples of 5 with a repeated digit. Choices 504,792,848,952,1296; index 2."""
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

CH=[504,792,848,952,1296]; ci=2
M=[n for n in F if n%5==0]; rep=lambda n:len(set(str(n)))<len(str(n))
A=[n for n in M if rep(n)]; assert len(A)==CH[ci]==848
assert 2215 in A and 5235 in A and 3720 in M and 3720 not in A
assert len(M)==9*10*10*2==1800
N0=[n for n in M if not rep(n) and n%10==0]; N5=[n for n in M if not rep(n) and n%10==5]
assert len(N0)==9*8*7==504 and len(N5)==8*8*7==448 and 504+448==952 and 1800-952==848
# direct count by (first digit, last digit)
E={}
for n in A: E.setdefault((n//1000,n%10),[]).append(n)
assert len(E.pop((5,5)))==100
assert len(E)==17==9+8 and sum(k[1]==0 for k in E)==9
for (a,z),v in E.items():
    assert len(v)==44
    assert sum((n//100)%10 in (a,z) for n in v)==20 and sum((n//100)%10 not in (a,z) for n in v)==24
assert 2*10==20 and 8*3==24 and 17*44==748 and 748+100==848
# traps
assert len(N0)==CH[0] and 1800-504==1296==CH[4] and 1800-2*504==792==CH[1] and 952==CH[3]
# variant: three-digit even numbers
B=[n for n in range(100,1000,2)]; R=[n for n in B if rep(n)]
U=[n for n in B if not rep(n)]
assert len(B)==450==9*10*5 and sum(n%10==0 for n in U)==72
assert all(sum(n%10==e for n in U)==64 for e in (2,4,6,8)) and 4*64==256 and len(R)==122==450-72-256
print("ok",len(A),"variant",len(R))
