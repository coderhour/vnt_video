"""1..1000 neither square nor cube: 962 (C). Variant 1..500: 473."""
CH=[959,960,962,969,990]; IDX=2
def sets(N): return {i*i for i in range(1,N+1) if i*i<=N},{i**3 for i in range(1,N+1) if i**3<=N}
S,C=sets(1000); A=len([n for n in range(1,1001) if n not in S and n not in C]); assert A==962==CH[IDX]
assert len(S)==31 and 31**2==961 and 32**2==1024 and len(C)==10 and 10**3==1000
assert 9 in S and 8 in C and 10 not in S|C
assert 8*8==4*4*4==64 and sorted(S&C)==[1,64,729]==[k**3 for k in (1,4,9)]
sq=lambda n:any(i*i==n for i in range(1,n+1))
assert [k for k in range(1,11) if sq(k)]==[1,4,9] and all(sq(k**3)==sq(k) for k in range(1,31))
assert 31+10==41 and 41-3==38==len(S|C) and 1000-38==962
assert sorted(C-S)==[8,27,125,216,343,512,1000] and 1000-31==969 and 969-7==962
# traps
assert 1000-41==CH[0] and 1000-(41-1)==CH[1] and 1000-len(S)==CH[3] and 1000-len(C)==CH[4]
# variant
s,c=sets(500); V=500-len(s|c)
assert 22**2==484 and 23**2>500 and len(s)==22 and 7**3==343 and 8**3==512 and len(c)==7 and s&c=={1,64}
assert min(x for x in S&C if x>64)==729>500 and 22+7-2==27 and V==500-27==473
print('OK',A,V)
