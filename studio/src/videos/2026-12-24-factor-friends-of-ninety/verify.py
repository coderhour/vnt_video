"""1..90 sharing a factor > 1 with 90: 66 (D). Variant 1..140 with 140: 92."""
from math import gcd
CH=[24,45,63,66,93]; IDX=3
R=range(1,91)
L=[n for n in R if gcd(n,90)>1]; assert len(L)==66==CH[IDX]
assert 2*3*3*5==90 and gcd(15,90)>1 and 15%5==90%5==0 and gcd(7,90)==1
assert L==[n for n in R if n%2==0 or n%3==0 or n%5==0]
# block of thirty
B=[n for n in range(1,31) if n%2 and n%3 and n%5]; assert B==[1,7,11,13,17,19,23,29]
O=[n for n in R if gcd(n,90)==1]; assert O==[n+30*k for k in range(3) for n in B] and len(O)==3*8==24
assert 90-24==66
# fractions: 45, 30, 24
odd=[n for n in R if n%2]; no3=[n for n in odd if n%3]; no5=[n for n in no3 if n%5]
assert (len(odd),len(no3),len(no5))==(45,30,24)
assert all(sum(n%3==0 for n in odd[i:i+3])==1 for i in range(0,45,3)) and all(sum(n%5==0 for n in no3[i:i+10])==2 for i in range(0,30,10))
# traps
m=lambda k:{n for n in R if n%k==0}
assert len(O)==CH[0] and len(m(2))==CH[1]
assert all(n in L and n%2 for n in (3,5,9,15)) and len(m(2)|{3,5,9,15})<66
g=[len(m(k)) for k in (2,3,5)]; assert g==[45,30,18] and sum(g)==CH[4]>90 and 6 in m(2)&m(3)
p=[len(m(2)&m(3)),len(m(2)&m(5)),len(m(3)&m(5))]; assert p==[15,9,6] and sum(g)-sum(p)==CH[2]
t=sorted(m(2)&m(3)&m(5)); assert t==[30,60,90] and 63+3==66
# variant
N=140; assert 2*2*5*7==N
a=[n for n in range(1,N+1) if n%2]; b=[n for n in a if n%5]; c=[n for n in b if n%7]
assert (len(a),len(b),len(c))==(70,56,48) and 70*4==56*5 and 56*6==48*7
V=sum(gcd(n,N)>1 for n in range(1,N+1)); assert V==N-48==92
print('OK',len(L),V)
