"""Square 10, triangles ABM and DCN: area inside exactly one. Exact cross-sections + a cell count."""
from fractions import Fraction as F
CH=[25,40,50,60,75]; CI=2
def widths(y,s=10):                                        # widths at height y: both triangles are centered at s/2
    up=F(s)-y; dn=F(y); return up,dn,min(up,dn)
n=1000; dy=F(10,n)
S=[widths((i+F(1,2))*dy) for i in range(n)]                # midpoint rule is exact: widths are linear between 0, 5, 10
U,D,O=(sum(w[k] for w in S)*dy for k in range(3))
assert (U,D,O)==(50,50,25)
assert U+D-2*O==CH[CI]==50 and U-O==D-O==25
assert widths(F(5))==(5,5,5) and all(widths(F(k,10))[0]!=widths(F(k,10))[1] for k in range(101) if k!=50)  # cross only halfway up
assert 5*10==50 and F(5*10,2)==O
# independent: classify cell centers of a fine grid
N=400; q=[0]*3
for i in range(N):
    for j in range(N):
        x,y=2*i+1,2*j+1                                    # in units of 10/(2N)
        a=abs(x-N)*2<2*N-y; b=abs(x-N)*2<y
        q[a+b]+=1
        if a+b==1 and x<N and y<N: q.append(1)
one=q[1]*100/N/N; ll=len(q[3:])*100/N/N
assert abs(one-50)<.3 and abs(ll-F(25,2))<.1 and abs(q[2]*100/N/N-25)<.3
assert F(5*5,2)*4==50==100//2                              # solution 2
traps={25:O,75:U+D-O}; assert all(k==v for k,v in traps.items())
for c,d,w in((40,30,6),(60,20,4)): assert U+D-2*d==c and F(w*10,2)==d!=O
assert set(traps)|{40,50,60}==set(CH)
# variant: 8 by 5 rectangle at (0,0), 6 by 6 square at (4,2)
r={(x,y) for x in range(8) for y in range(5)}; s={(x,y) for x in range(4,10) for y in range(2,8)}
o=r&s; assert (len(r),len(s),len(o))==(40,36,12)
assert {x for x,_ in o}=={4,5,6,7} and {y for _,y in o}=={2,3,4}
assert len(r-s)==28 and len(s-r)==24 and len(r^s)==52==40+36-2*12
print('OK: 50, variant 52')
