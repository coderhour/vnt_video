"""amc8 geometry c1-799: rectangle, perimeter 34, corners on a circle of diameter 13 -> area."""
from fractions import Fraction as F
from math import hypot
CH=[30,60,65,78,120]; I=1
def area(per,d): s=F(per,2); return (s*s-d*d)/2
def sides(per,d): return [(a,per//2-a) for a in range(1,per//4+1) if a*a+(per//2-a)**2==d*d]
assert area(34,13)==60==CH[I] and sides(34,13)==[(5,12)]
# inscribed: corners of a 5x12 rectangle are all 6.5 from the crossing point of its diagonals
c=(2.5,6.); assert {round(hypot(x-c[0],y-c[1]),9) for x in (0,5) for y in (0,12)}=={6.5}
# only one point is equally far from all corners (grid check in quarter units)
eq=[(x,y) for x in range(-40,60) for y in range(-40,90) if len({(x-p)**2+(y-q)**2 for p in (0,20) for q in (0,48)})==1]
assert eq==[(10,24)]
assert 34//2==17==5+12 and 5*5==25 and 12*12==144 and 25+144==169==13*13
# leg total fixed at 17: the long side only grows as the legs move apart, so 5, 12 is the only fit
h=[a*a+(17-a)**2 for a in (F(i,20) for i in range(1,171))]; assert all(x>y for x,y in zip(h,h[1:])) and h.count(169)==1
# ring of four triangles
assert 17*17==289 and 289-169==120==4*F(5*12,2) and F(120,2)==60
# the ring: vertices of the tilted square on the 17-square; side 13, right angle
P=[(5,0),(17,5),(12,17),(0,12)]
for i in range(4):
    (x,y),(u,v),(w,z)=P[i],P[(i+1)%4],P[(i+2)%4]
    assert hypot(u-x,v-y)==13 and (u-x)*(w-u)+(v-y)*(z-v)==0
# traps
assert F(5*12,2)==30==CH[0] and 5*13==65==CH[2] and F(12*13,2)==78==CH[3] and 2*60==120==CH[4]
# variant: perimeter 28, radius 5
assert 2*5==10 and 28//2==14 and 14*14==196 and 10*10==100 and 196-100==96 and area(28,10)==48
assert sides(28,10)==[(6,8)] and 36+64==100
# off-scale figures
near=lambda v:min(CH,key=lambda c:abs(c-v))
def rulers(s,l,per,d):
    g=hypot(s,l); h=per/2; S,L=s*d/g,l*d/g
    return S*L, h*h*s*l/(s+l)**2, S*(h-S), L*(h-L)
R=rulers(300,400,34,13); assert all(near(v)!=60 for v in R),R
assert hypot(300,400)==500
V=rulers(200,500,28,10); assert abs(V[0]-48)>7 and abs(V[1]-48)>7,V   # no choices shown there
print('OK 60 / 48',[round(v) for v in R],[round(v) for v in V])
