"""amc_practice_amc8_counting_template:c1-695. abc with both jumps >= 2: 35 (B, index 1). Variant jumps >= 3: 10."""
from itertools import combinations as C, permutations
from collections import Counter
CH=[20,35,56,84,120]
D=lambda n:tuple(map(int,str(n)))
def nums(g1,g2): return [D(n) for n in range(100,1000) if D(n)[1]-D(n)[0]>=g1 and D(n)[2]-D(n)[1]>=g2]
g=nums(2,2); assert len(g)==35==CH[1]
assert D(147) in g and D(249) in g and D(239) not in g and all(0 not in p for p in g)
# solution 1: rows as spoken
def rows(g):
    R={}
    for m in sorted({p[1] for p in g}):
        L=sorted({p[0] for p in g if p[1]==m}); T=sorted({p[2] for p in g if p[1]==m})
        assert len(L)*len(T)==sum(p[1]==m for p in g); R[m]=(L,T)
    return R
R=rows(g); assert R=={m:(list(range(1,m-1)),list(range(m+2,10))) for m in range(3,8)}
assert [len(a)*len(b) for a,b in R.values()]==[5,8,9,8,5] and sum([5,8,9,8,5])==35
# solution 2
sq=lambda p:(p[0],p[1]-1,p[2]-2)
assert sq(D(147))==(1,3,5) and sq(D(249))==(2,3,7)
assert sorted(map(sq,g))==sorted(C(range(1,8),3)) and max(p[2] for p in map(sq,g))==7
assert len(list(permutations(range(7),3)))==7*6*5==210 and 210//6==35
assert all(sum(list(q)==sorted(q) for q in permutations(t))==1 and len(list(permutations(t)))==6 for t in C(range(1,8),3))
# traps
assert CH[0]==sum(9 not in p for p in g) and D(149) in g
assert CH[2]==len(nums(2,1))==len(list(C(range(1,9),3)))!=len(nums(2,-9)) and D(145) in nums(2,1) and D(145) not in g
assert CH[3]==len(nums(1,1)) and D(123) in nums(1,1)
assert CH[4]==len(list(C(range(10),3))) and (0,1,2) in C(range(10),3)
# variant
v=nums(3,3); assert D(148) in v and len(v)==10
assert rows(v)=={4:([1],[7,8,9]),5:([1,2],[8,9]),6:([1,2,3],[9])} and 3+4+3==10
print('ok')
