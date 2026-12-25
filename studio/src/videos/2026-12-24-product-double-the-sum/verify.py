"""c1-683: two-digit numbers whose digit product is exactly twice the digit sum. Run: python3 verify.py"""
CH=[1,2,3,4,5]; CI=2
D=lambda n:(n//10,n%10)
P=lambda n:D(n)[0]*D(n)[1]; S=lambda n:sum(D(n))
N=[n for n in range(10,100) if P(n)==2*S(n)]
assert N==[36,44,63] and len(N)==CH[CI]
assert P(45)==20 and S(45)==9 and 2*9==18 and 45 not in N
assert P(36)==18==2*S(36)
# solution 1: tens digit t -> (t-2)*ones == 2t
for o in range(10):
    assert 1*o<2*(1+o) and 2*(2+o)-2*o==4
need={t:(t-2,2*t) for t in range(3,10)}
assert need=={3:(1,6),4:(2,8),5:(3,10),6:(4,12),7:(5,14),8:(6,16),9:(7,18)}
works={t:o for t,(k,v) in need.items() for o in range(10) if k*o==v}
assert works=={3:6,4:4,6:3}
# solution 2: rectangle; no digit 0,1,2 can work in either place
assert all(P(n)<2*S(n) for n in range(10,100) if min(D(n))<=2)
assert all(P(n)==P(10*(n%10)+n//10) and S(n)==S(10*(n%10)+n//10) for n in range(10,100) if n%10)  # swapping digits
for n in N:
    a,b=D(n); assert 2*b+2*a==P(n) and (a-2)*(b-2)==P(n)-(2*b+2*a-4)==4
fac=[(x,4//x) for x in range(1,5) if 4%x==0]; assert fac==[(1,4),(2,2),(4,1)]
assert [10*(x+2)+y+2 for x,y in fac]==N
# traps
assert [n for n in N if D(n)[0]==D(n)[1]]==[44]           # A 1
assert len(N)-1==CH[1]                                     # B 2, without 44
twice=[x for n in N for x in ((n,n) if n==44 else (n,))]
assert len(twice)==CH[3]                                   # D 4, 44 twice
assert 0*0==2*(0+0) and len(twice)+1==CH[4]                # E 5, and 00
# variant: product = sum + 5
V=[n for n in range(10,100) if P(n)==S(n)+5]
assert V==[27,34,43,72]
assert all(P(n)<S(n) for n in range(10,100) if min(D(n))<=1)
f6=[(x,6//x) for x in range(1,7) if 6%x==0]; assert f6==[(1,6),(2,3),(3,2),(6,1)]
assert [10*(x+1)+y+1 for x,y in f6]==V
for n in V:
    a,b=D(n); assert (a-1)*(b-1)==P(n)-(S(n)-1)==6
print('answer 3 (C), variant 4')
