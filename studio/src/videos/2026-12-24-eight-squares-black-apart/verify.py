"""c1-709: 2x4 grid black/white, no two black share a side -> 41 (index 2). Variant 2x5 -> 99."""
from itertools import product
CH=[34,40,41,49,81]
W,T,B=0,1,2                                      # column types (both black breaks the rule)
def brute(n):                                    # real cells, 2 x n
    out=[]
    for g in product((0,1),repeat=2*n):
        t,b=g[:n],g[n:]
        if any(t[i]&b[i] for i in range(n)) or any(t[i]&t[i+1] or b[i]&b[i+1] for i in range(n-1)): continue
        out.append(tuple(T if t[i] else B if b[i] else W for i in range(n)))
    return out
G={n:brute(n) for n in range(1,6)}
assert [len(G[n]) for n in range(1,6)]==[3,7,17,41,99] and CH[2]==41
nxt={x:sum(1 for y in (W,T,B) if (x,y) in G[2]) for x in (W,T,B)}
assert nxt=={W:3,T:2,B:2}
end=lambda n:(sum(g[-1]==W for g in G[n]),sum(g[-1]!=W for g in G[n]))
assert [end(n) for n in (1,2,3,4)]==[(1,2),(3,4),(7,10),(17,24)]
assert 1*3+2*2==7 and (3*3,4*2)==(9,8) and 9+8==17 and (7*3,10*2)==(21,20) and 21+20==41
# solution 2: two halves
top=[g for g in G[2] if g[-1]==T]; assert sorted(top)==[(W,T),(B,T)] and len([g for g in G[2] if g[0]==T])==2
pairs=[(a,b) for a in G[2] for b in G[2]]; clash=[p for p in pairs if p[0][-1]==p[1][0]!=W]
assert len(pairs)==49==CH[3] and sum(p[0][-1]==T for p in clash)==4==sum(p[0][-1]==B for p in clash) and 49-len(clash)==41
for a in product((0,1),repeat=4):                # raw 2x2 blocks (t1,t2,b1,b2): no legal pair clashes in both rows
    for b in product((0,1),repeat=4):
        ok=lambda g:not(g[0]&g[1] or g[2]&g[3] or g[0]&g[2] or g[1]&g[3])
        assert not(ok(a) and ok(b) and a[1]&b[0] and a[3]&b[2])
# traps
assert 3**4==81==CH[4] and 41-1==CH[1] and len(G[3])*2==34==CH[0]
# variant
assert (17*3,24*2)==(51,48) and 51+48==99==len(G[5])
print('ok 41 99')
