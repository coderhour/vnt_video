"""6a3b8 divisible by 88: 2 pairs (C). Variant 9a2b2: 1 pair."""
CH=[0,1,2,3,4]; IDX=2; D=range(10)
P=[(a,b) for a in D for b in D if (60308+1000*a+10*b)%88==0]
assert P==[(0,6),(4,2)] and len(P)==CH[IDX]==2
assert 88*731==64328 and 88*686==60368 and 88==8*11 and 1000==8*125
# eight test
B=[b for b in D if (308+10*b)%8==0]; assert B==[2,6] and 320%8==0
assert [n for n in range(280,420) if n%8==0 and n%10==8]==[288,328,368,408]
# eleven test
assert 17-6==11 and max(D)*2==18
sums={a+b for a in D for b in D if (17-a-b)%11==0}; assert sums=={6,17}
assert all(((60308+1000*a+10*b)%11==0)==((6-a+3-b+8)%11==0) for a in D for b in D)
assert {b:[s-b for s in sorted(sums)] for b in B}=={2:[4,15],6:[0,11]}
# sol2
Q=[(a,b) for a in D for b in D if a+b in sums]
six=[q for q in Q if sum(q)==6]; sev=[q for q in Q if sum(q)==17]
assert six[0]==(0,6) and six[1]==(1,5) and six[-1]==(6,0) and len(six)==7 and sev==[(8,9),(9,8)] and len(Q)==9
assert [q for q in Q if q[1] in B]==P
# traps
assert len([p for p in P if p[1]==2])==CH[1]
assert len([(a,b) for a in D for b in B if 17-a-b==0])==CH[0]
assert len([s-b for b in B for s in sums])==CH[4]
assert all(len([a for a,b in P if b==k])==1 for k in B)
# variant
W=[(a,b) for a in D for b in D if (90202+1000*a+10*b)%88==0]; assert W==[(6,7)]
B2=[b for b in D if (202+10*b)%8==0]; assert B2==[3,7] and [n for n in range(202,300,10) if n%8==0]==[232,272]
S2={a+b for a in D for b in D if (13-a-b)%11==0}; assert S2=={2,13} and [s-3 for s in sorted(S2)]==[-1,10] and [s-7 for s in sorted(S2)]==[-5,6]
print('OK',P,W)
