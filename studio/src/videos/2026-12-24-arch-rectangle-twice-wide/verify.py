"""amc8 geometry c1-803: rectangle twice as wide as tall in a semicircle, radius 6 -> area."""
from fractions import Fraction as F
from math import hypot,sqrt
CH=[18,24,36,48,72]; I=2
def solve(r,k):   # width = k*height: (k h/2)^2 + h^2 = r^2 -> (h^2, area)
    h2=F(r*r)/(F(k,2)**2+1); return h2,k*h2
h2,area=solve(6,2); assert area==36==CH[I] and h2==18 and 2*h2==6*6==36
# numeric check: bisection on the height, corner distance to the center = 6
lo,hi=0.,6.
for _ in range(80):
    m=(lo+hi)/2
    if hypot(m,m)<6: lo=m
    else: hi=m
assert abs(2*lo*lo-36)<1e-9
# solution 2: mirrored shape 2h by 2h, diagonals 12, four triangles with legs 6
tri=F(6*6,2); assert tri==18 and 4*tri==4*h2==72 and 2*tri==36
# traps
assert h2==18==CH[0] and 2*area==72==CH[4]==4*tri
for c in (24,48):       # for a 2:1 rectangle, corner distance^2 = 2h^2 = area
    h=sqrt(c/2); assert abs(hypot(h,h)**2-c)<1e-9 and abs(2*h*h-c)<1e-9
assert 24<36<48 and hypot(sqrt(12),sqrt(12))<6<hypot(sqrt(24),sqrt(24))   # B inside, D outside the arc
# variant: radius 10, six times as wide
v2,va=solve(10,6); assert v2==10 and va==60 and F(6,2)==3 and 3*3==9 and 9+1==10 and 10*v2==100
# off-scale figures (unit radius; corner stays on the arc): height .40 r
near=lambda v:min(CH,key=lambda c:abs(c-v))
b=.40; a=sqrt(1-b*b); assert round(400*a)==367
assert near(2*a*b*36)==24 and near((2*a*6)**2/2)==72 and near(2*(b*6)**2)==18
b=.55; a=sqrt(1-b*b); assert round(400*a)==334
for v in (2*a*b*100,(20*a)**2/6,6*(10*b)**2): assert abs(v-60)>12,v
print('OK 36 / 60')
