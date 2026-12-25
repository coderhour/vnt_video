"""3-digit numbers, different digits from 1-6, multiples of 6: 24 (D). Variant multiples of 15: 8."""
from itertools import permutations, combinations, product
CH=[12,16,20,24,36]; IDX=3
N=[100*a+10*b+c for a,b,c in permutations(range(1,7),3)]
G=[n for n in N if n%6==0]; assert len(G)==24==CH[IDX]
assert 132==6*22 and 132 in G and 312 in G and 222%6==0 and 222 not in N
S=[s for s in combinations(range(1,7),3) if sum(s)%3==0]; by={}
for s in S: by.setdefault(sum(s),[]).append(s)
assert by=={6:[(1,2,3)],9:[(1,2,6),(1,3,5),(2,3,4)],12:[(1,5,6),(2,4,6),(3,4,5)],15:[(4,5,6)]} and len(S)==8
assert min(map(sum,combinations(range(1,7),3)))==6 and max(map(sum,combinations(range(1,7),3)))==15
# list stops: next smallest digit gives a sum already past 9 / 12
for k,m in ((9,3),(12,4)): assert max(t[0] for t in by[k])==m-1 and m+(m+1)+(m+2)>k
ev=lambda s:sum(d%2==0 for d in s)
assert [ev(s) for k in (6,15,9,12) for s in by[k]]==[1,2,2,0,2,1,3,1] and sum(map(ev,S))==12 and 12*2==24
# solution 2
g={r:[d for d in range(1,7) if d%3==r] for r in range(3)}; assert g=={1:[1,4],2:[2,5],0:[3,6]}
assert all(sorted(d%3 for d in s)==[0,1,2] for s in S)
for r in g:   # both digits of a group: the third would have to come from the same group
    assert {x for x in range(3) if (sum(g[r])+x)%3==0}=={r}
assert all(sum(n%10==e for n in G)==8 for e in (2,4,6)) and 3*2*2*2==24
# traps
assert sum(map(ev,S))==CH[0] and len(S)*2==CH[1] and ev((2,4,6))==3 and ev((1,3,5))==0
E=[n for n in N if n%2==0]; assert len(E)==60==3*5*4 and 60//3==CH[2] and sum(n%3==0 for n in E)==24
assert sum((100*a+10*b+c)%6==0 for a,b,c in product(range(1,7),repeat=3))==CH[4]
# variant
V=[n for n in N if n%15==0]; assert len(V)==8==2*2*2 and all(n%10==5 for n in V)
assert {tuple(sorted((n//100,n//10%10))) for n in V}=={(1,3),(1,6),(3,4),(4,6)}
print('OK',len(G),len(V))
