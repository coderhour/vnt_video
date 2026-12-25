"""amc8 geometry c1-434: rectangle, diagonal 29, perimeter 82 -> area."""
from fractions import Fraction as F
from math import hypot,sqrt
CH=[210,420,441,840,1681]; I=1
def area(per,d): s=F(per,2); return (s*s-d*d)/2
assert area(82,29)==420==CH[I]
assert 82//2==41 and 29*29==841 and 41*41==1681 and 1681-841==840==2*420
T={x:x*x+(41-x)**2 for x in range(1,21)}
assert [x for x in T if T[x]==841]==[20] and 20*21==420 and 20*20==400 and 21*21==441 and 400+441==841
assert T[1]==1+1600==1601 and all(T[x]>T[x+1] for x in range(1,20))   # total shrinks as the sides get closer
assert 2*20+2*21==82
# traps
assert 2*420==840==CH[3] and F(420,2)==210==CH[0] and 41**2==1681==CH[4] and 21*21==441==CH[2] and 21+21==42!=41
assert 1681==841+2*420                                # two squares + ours + one extra copy
# variant: diagonal 8, perimeter 20
assert 20//2==10 and 10*10==100 and 8*8==64 and 100-64==36 and area(20,8)==18
assert not [x for x in range(1,6) if x*x+(10-x)**2==64]            # no whole-number sides
p={x:x*(10-x) for x in range(1,6)}; assert list(p.values())==sorted(p.values()); assert p[2]==16<18<21==p[3] and 18 not in p.values()
r=sqrt(100-72); a,b=(10-r)/2,(10+r)/2                              # a real rectangle exists
assert 2<a<3 and abs(hypot(a,b)-8)<1e-9 and abs(a*b-18)<1e-9 and abs(2*(a+b)-20)<1e-9
# off-scale figures
near=lambda v:min(CH,key=lambda c:abs(c-v))
def rulers(s,l,per,d): g=hypot(s,l); return s*l*(d/g)**2,(per/2)**2*s*l/(s+l)**2
R=rulers(180,600,82,29); assert all(near(v)==210 for v in R),R
V=rulers(300,500,20,8); assert all(abs(v-18)>5 for v in V),V
print('OK 420 / 18',[round(v) for v in R],[round(v) for v in V])
