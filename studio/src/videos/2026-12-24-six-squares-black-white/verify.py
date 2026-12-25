"""mock c1-022: 2x3 grid black/white, no two black share a side -> 17 (index 2). Variant: bottom right square removed -> 12."""
from itertools import combinations, product
CH=[13,16,17,18,21]
CELLS=[(r,c) for r in range(2) for c in range(3)]
adj=lambda a,b:abs(a[0]-b[0])+abs(a[1]-b[1])==1
def good(cells): return [set(s) for k in range(len(cells)+1) for s in combinations(cells,k) if not any(adj(a,b) for a,b in combinations(s,2))]
G=good(CELLS); by=[sum(len(s)==k for s in G) for k in range(7)]
assert len(G)==17==CH[2] and by==[1,6,8,2,0,0,0]
pairs=list(combinations(CELLS,2)); assert 6*5==30 and len(pairs)==15
side=[p for p in pairs if adj(*p) and p[0][0]==p[1][0]]; stack=[p for p in pairs if adj(*p) and p[0][1]==p[1][1]]
assert len(side)==4 and len(stack)==3 and 15-7==8
assert sorted(sorted((c,r) for r,c in s) for s in G if len(s)==3)==[[(0,0),(1,1),(2,0)],[(0,1),(1,0),(2,1)]]
def mid(G):   # by middle column: white, top, bottom
    return [sum((0,1) not in s and (1,1) not in s for s in G),sum((0,1) in s for s in G),sum((1,1) in s for s in G)]
assert mid(G)==[3*3,2*2,2*2]
# traps
corner=[p for p in pairs if abs(p[0][0]-p[1][0])==1==abs(p[0][1]-p[1][1])]
assert len(corner)==4 and 1+6+len(corner)+2==CH[0]
assert 17-1==CH[1] and 17+1==CH[3]
assert 1+6+(15-len(stack))+2==CH[4]
# variant
V=good([c for c in CELLS if c!=(1,2)])
assert mid(V)==[3*2,2*1,2*2] and len(V)==12
print('ok 17 12')
