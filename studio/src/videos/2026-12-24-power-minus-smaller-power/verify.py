"""Different values of 2^a - 2^b, 0<=b<a<=6: 21 (B). Variant 3^a - 3^b, a<=4: 10."""
from itertools import permutations
CH=[15,21,22,36,42]; IDX=1
def rows(p,m): return {a:[p**a-p**b for b in range(a)] for a in range(1,m+1)}
R=rows(2,6); V=[x for r in R.values() for x in r]
assert len(set(V))==len(V)==21==CH[IDX]
P=[2**k for k in range(7)]; assert P==[1,2,4,8,16,32,64] and 2**3-2**1==6
assert R[1]==[1] and R[2]==[3,2] and R[3]==[7,6,4] and [len(R[a]) for a in (4,5,6)]==[4,5,6]
for a,r in R.items(): assert min(r)==2**a//2 and max(r)==2**a-1
assert (min(R[4]),max(R[4]),min(R[5]),max(R[5]))==(8,15,16,31)
assert all(max(R[a])+1==min(R[a+1]) for a in range(1,6)) and sum(range(1,7))==21
# binary
assert 7*6==42 and 42//2==21 and 64-4==60 and format(60,'b')=='111100' and 60==32+16+8+4 and all(len(set(r))==len(r) for r in R.values())
for a in R:
    for b in range(a):
        s=format(2**a-2**b,'b'); assert s=='1'*(a-b)+'0'*b and len(s)==a
# traps
assert len(list(permutations(P,2)))==CH[4]
assert len({x-y for x in P[1:] for y in P[1:] if x>y})==CH[0]
A=[(a,b) for a in range(1,7) for b in range(0,6)]; assert len(A)==CH[3] and (2,5) in A
assert len({x-y for x in P for y in P if x>=y})==CH[2]
# variant
W=rows(3,4); X=[x for r in W.values() for x in r]
assert [3**k for k in range(5)]==[1,3,9,27,81]
assert W=={1:[2],2:[8,6],3:[26,24,18],4:[80,78,72,54]} and len(set(X))==len(X)==10==1+2+3+4
print('OK',len(V),len(X))
