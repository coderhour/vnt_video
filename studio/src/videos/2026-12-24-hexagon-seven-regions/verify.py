"""c1-735: hexagon with center + ring of 6, 3 colors, borders differ -> 6 (index 0). Variant: center + ring of 5 -> 0."""
from itertools import product
CH=[6,12,18,24,27]
def cols(n,k=3):   # g[0]=center, g[1..n] ring in order
    return [g for g in product(range(k),repeat=n+1) if all(g[0]!=x for x in g[1:]) and all(g[1+i]!=g[1+(i+1)%n] for i in range(n))]
G=cols(6); assert len(G)==6==CH[0]==3*2
R,B,Gr=0,1,2
assert (R,B,Gr,B,Gr,B,Gr) in G and (R,Gr,B,Gr,B,Gr,B) in G      # spoken walk, and the switched one
assert sum(g[0]==R for g in G)==2 and {g[0] for g in G}=={0,1,2}
# sol 2: center + two neighbors all different, the rest forced
assert len({g[:3] for g in G})==3*2*1==6 and all(len(set(g[:3]))==3 for g in G)
for g in G:
    for i in range(3,7): assert len({0,1,2}-{g[0],g[i-1]})==1
# traps
assert 3*2*2==CH[1] and 3*6==CH[2] and 3*2**3==CH[3] and 3**3==CH[4]
# trap D: center, pieces 1,3,5 free among 2 colors -> 24; a piece between two different ones has no color
free=[(c,a,b,d) for c in range(3) for a,b,d in product([x for x in range(3) if x!=c],repeat=3)]
assert len(free)==24 and all({0,1,2}-{c,a,b}==set() for c,a,b,d in free if a!=b)
# variant
assert len(cols(5))==0
for s in ((B,Gr),(Gr,B)):
    w=[s[i%2] for i in range(5)]; assert w[0]==w[-1]
assert all((len(cols(n))>0)==(n%2==0) for n in range(3,10))
print('ok 6 0')
