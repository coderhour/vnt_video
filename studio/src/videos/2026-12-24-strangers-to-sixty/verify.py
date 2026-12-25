"""1..50 coprime to 60: 14 (C). Variant 1..80 coprime to 84: 23."""
from math import gcd
CH=[12,13,14,16,20]; IDX=2
R=range(1,51)
L=[n for n in R if gcd(n,60)==1]; assert len(L)==14==CH[IDX]
assert 2*2*3*5==60 and 8%4==60%4==0 and gcd(7,60)==1
f=[n for n in L if n<=30]; r=[n for n in L if n>30]
assert f==[1,7,11,13,17,19,23,29] and r==[31,37,41,43,47,49]==[n+30 for n in f if n+30<=50] and len(r)==6
nxt=min(n for n in range(51,99) if gcd(n,60)==1); assert nxt==53
# shut lockers
m=lambda k:{n for n in R if n%k==0}
g=[len(m(k)) for k in (2,3,5)]; p=[len(m(k)) for k in (6,10,15)]
assert g==[25,16,10] and sum(g)==51 and p==[8,5,3] and 51-sum(p)==35 and m(30)=={30}
assert len(m(2)|m(3)|m(5))==36==35+1 and 50-36==14
# traps
prime=lambda n:n>1 and all(n%d for d in range(2,n))
assert len([n for n in L if n!=1])==CH[1]
assert len([n for n in R if prime(n)])==15 # all primes to 50, so the trap must say "on our open list"
P=[n for n in L if prime(n)]; assert len(P)==CH[0] and set(L)-set(P)=={1,49} and 60%7
S=[n for n in range(1,61) if gcd(n,60)==1]; assert len(S)==8+8==CH[3] and [n for n in S if n>50]==[53,59]
E5=[n for n in R if n%2 and n%5]; assert len(E5)==CH[4]
w=sorted(set(E5)-set(L)); assert w==[3,9,21,27,33,39]
# variant
V=[n for n in range(1,81) if gcd(n,84)==1]; b=[n for n in V if n<=42]
assert 2*2*3*7==84 and 2*3*7==42 and b==[1,5,11,13,17,19,23,25,29,31,37,41] and len(b)==12
assert [n+42 for n in b if n+42>80]==[83] and V==b+[n+42 for n in b if n+42<=80] and len(V)==23==12+11
print('OK',len(L),len(V))
