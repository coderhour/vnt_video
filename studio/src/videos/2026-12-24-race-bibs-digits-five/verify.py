"""1..1000 with digit sum 5: 21 (C). Variant digit sum 8: 45."""
from itertools import combinations
CH=[15,20,21,35,56]; IDX=2
ds=lambda n:sum(map(int,str(n)))
L=[n for n in range(1,1001) if ds(n)==5]; assert len(L)==21==CH[IDX] and 32 in L and 104 in L and ds(1000)==1
rows=[[n for n in L if n//100==h] for h in range(10)]
assert rows[0]==[5,14,23,32,41,50] and [len(r) for r in rows]==[6,5,4,3,2,1,0,0,0,0] and rows[5]==[500]
assert [n//10%10 for n in rows[1]]==[0,1,2,3,4] and 6+5+4+3+2+1==21
def jars(s,d=2): # marbles s, dividers d -> tuples
    out=[]
    for c in combinations(range(s+d),d):
        e=(-1,)+c+(s+d,); out.append(tuple(e[i+1]-e[i]-1 for i in range(d+1)))
    return out
num=lambda t:int(''.join(map(str,t)))
J=jars(5); assert (0,4,1) in J and len(J)==7*6//2==21 and max(map(max,J))<10 and sorted(map(num,J))==L
# traps
assert len(list(combinations(range(6),2)))==6*5//2==CH[0]
assert len([n for n in L if n!=5])==CH[1]
assert len(list(combinations(range(7),3)))==CH[3]
F=[num(t) for t in jars(5,3)]; assert len(F)==CH[4]==len(list(combinations(range(8),3))) and 1004 in F and 1004>1000
# variant
V=[n for n in range(1,1001) if ds(n)==8]; Q=jars(8)
assert len(V)==45==10*9//2 and sorted(map(num,Q))==V and max(map(max,Q))<10
print('OK',len(L),len(V))
# --- added at build: what the Composition draws ---
assert [len(r) for r in rows[:6]]==[6,5,4,3,2,1] and sum(len(r) for r in rows[:6])==21   # bars = true counts, shown only after the pause
assert 5+2==7 and 8+2==10 and 5+3==8 and 7*6*5//6==CH[3] and 8*7*6//6==CH[4]               # spot rows and trap-card sums
assert max(map(len,map(str,(32,104,1000,1004))))==4 and ds(1004)==5 and 1004>1000           # bibs on screen: 1004 is past the banner
assert [n for n in (302,311,320,401,410,500) if ds(n)!=5]==[]                               # list chips
