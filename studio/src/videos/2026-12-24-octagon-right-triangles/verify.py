"""Verify 2026-12-24-octagon-right-triangles (amc_practice_amc8_counting_template:c1-558)."""
from itertools import combinations
from math import cos,sin,pi
choices=[8,16,24,32,48]; ci=2
def run(n):
    P=[(cos(2*pi*k/n),sin(2*pi*k/n)) for k in range(n)]
    def right(t):
        r=[]
        for i in range(3):
            a,b,c=t[i],t[(i+1)%3],t[(i+2)%3]
            if abs(sum((P[b][j]-P[a][j])*(P[c][j]-P[a][j]) for j in (0,1)))<1e-9: r.append(a)
        return r
    T=[(t,right(t)) for t in combinations(range(n),3) if right(t)]
    assert all(len(r)==1 for _,r in T)
    D=[(k,k+n//2) for k in range(n//2)]
    # right angle <=> a diameter side, and exactly one diameter side
    for t in combinations(range(n),3): assert sum(set(d)<=set(t) for d in D)==(1 if right(t) else 0)
    # rectangles: each right triangle lies in exactly one
    R=[set(a)|set(b) for a,b in combinations(D,2)]
    for q in R: assert all(right(t) for t in combinations(sorted(q),3))
    for t,_ in T: assert sum(set(t)<=q for q in R)==1
    for t,(q,) in T: assert set(t)|{(q+n//2)%n} in R      # add the point opposite the square corner
    iso=[t for t,(r,) in T if len({(r-x)%n if (r-x)%n<=n//2 else n-(r-x)%n for x in t if x!=r})==1]
    return T,D,R,iso
T,D,R,iso=run(8)
assert len(T)==24==choices[ci] and len(D)==4 and 8-2==6 and 4*6==24 and len(R)==6==4*3//2 and 6*4==24
assert all(sum(set(d)<=set(t) for t,_ in T)==6 for d in D)
assert choices[3]==len(D)*8 and choices[4]==8*6==2*len(T) and len(iso)==8==4*2
assert all(sum(set(d)<=set(t) for t in iso)==2 for d in D)
assert choices[1]==len(T)-len(iso) and choices[0]==len(iso)
T,D,R,iso=run(10)
assert len(T)==40 and len(D)==5 and 10-2==8 and 5*8==40
print('OK 24 (C), variant 40')
