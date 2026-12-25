"""c1-392: 2x2 grid, 3 colors, at least one side-sharing pair equal -> 63 (index 2). Variant 5 colors -> 365."""
from itertools import product, combinations
CH=[18,57,63,72,78]
PAIRS=[(0,1),(2,3),(0,2),(1,3)]              # 0 1 / 2 3 ; the diagonals (0,3),(1,2) meet at a point only
def split(k):
    A=list(product(range(k),repeat=4)); none=[g for g in A if all(g[a]!=g[b] for a,b in PAIRS)]
    return A,none,[g for g in A if g not in set(none)]
A,none,some=split(3)
assert len(PAIRS)==4 and len(A)==3**4==81 and len(some)==CH[2]==63
same=[g for g in none if g[0]==g[3]]; diff=[g for g in none if g[0]!=g[3]]
assert len(same)==3*2*2==12 and len(diff)==3*2*1==6 and len(none)==12+6==18==CH[0]
assert all(g[1]==g[2]==3-g[0]-g[3] for g in diff)       # only the third color is left
# solution 2: matches by number of colors
by={n:[g for g in some if len(set(g))==n] for n in (1,2,3)}
assert [len(by[n]) for n in (1,2,3)]==[3,36,24] and 3+36+24==63
for two in combinations(range(3),2):
    G=[g for g in A if set(g)<=set(two)]
    assert len(G)==16 and sum(len(set(g))==1 for g in G)==2
    chk=[g for g in G if g in none]; assert len(chk)==2 and all(g[0]==g[3]!=g[1]==g[2] for g in chk)
    assert 16-2-2==12==sum(set(g)==set(two) for g in some)
assert 4*3*2==24==len(by[3])
assert all(sum(g[a]==g[b] for a,b in PAIRS)==1 for g in by[3])
# traps
walk=[g for g in A if g[0]!=g[1] and g[1]!=g[3] and g[3]!=g[2]]   # around the grid, last-first check forgotten
assert len(walk)==3*2*2*2==24 and 81-len(walk)==CH[1]
assert 81-sum(len(set(g))==1 for g in A)==78==CH[4]
assert 81-CH[3]==9<len(same)
# variant
A,none,some=split(5)
assert len(A)==625 and sum(g[0]==g[3] for g in none)==5*4*4==80 and sum(g[0]!=g[3] for g in none)==5*4*3*3==180
assert len(none)==260 and len(some)==365
print('ok 63 365')
