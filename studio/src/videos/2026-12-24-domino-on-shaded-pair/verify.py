"""c1-816: 2x6 board, dominoes, shaded top squares 3-4 covered by one domino -> 4 (index 2). Variant 2x7, top squares 4-5 -> 6."""
CH=[2,3,4,5,8]
def tilings(n,taken=()):
    out=[]
    def go(cov,D):
        f=[(r,c) for c in range(1,n+1) for r in (0,1) if (r,c) not in cov]
        if not f: out.append(frozenset(D)); return
        r,c=f[0]
        for q in ((r+1,c),(r,c+1)):
            if q[0]<2 and q[1]<=n and q not in cov: go(cov|{(r,c),q},D+[((r,c),q)])
    go(frozenset(taken),[]); return out
def fixed(n,c): return [t for t in tilings(n) if ((0,c),(0,c+1)) in t]
G=fixed(6,3); assert len(G)==4==CH[2]
assert all(((1,3),(1,4)) in t for t in G)                    # the second lying domino is forced
shade={(0,3),(0,4)}
# under it going left: 3 squares left on that side, no covering
left={(r,c) for r in (0,1) for c in (1,2)}|{(1,3)}; assert len(left-{(1,3),(1,2)})==3
assert not tilings(6,shade|{(1,2),(1,3)})
assert len(tilings(2))==2 and len(tilings(2))**2==4
name=lambda t:tuple('S' if ((0,c),(1,c)) in t else 'L' for c in (1,5))
assert sorted(map(name,G))==[('L','L'),('L','S'),('S','L'),('S','S')]
# traps
mir=lambda t:frozenset(tuple(sorted((r,7-c) for r,c in d)) for d in t)
assert len({min(sorted(t),sorted(mir(t))).__repr__() for t in G})==3==CH[1]
T4=tilings(4); assert len(T4)==5==CH[3] and sum(any(d[0][1]==2 and d[1][1]==3 for d in t) for t in T4)==1
assert 2*2*2==CH[4] and len(tilings(2))==CH[0]
# variant
V=fixed(7,4); assert len(V)==6 and all(((1,4),(1,5)) in t for t in V)
assert not tilings(7,{(0,4),(0,5),(1,5),(1,6)}) and 2*2-1==3
T3=tilings(3); assert len(T3)==3 and sorted(''.join('S' if ((0,c),(1,c)) in t else 'L' for c in (1,2,3)) for t in T3)==['LLS','SLL','SSS']
st=[t for t in T3 if ((0,1),(1,1)) in t]; assert len(st)==2 and all(((0,3),(1,3)) in t for t in T3 if t not in st)   # starts standing: 2, starts lying: 1
assert 3*2==6
print('ok 4 6')
