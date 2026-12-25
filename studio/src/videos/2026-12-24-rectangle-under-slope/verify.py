"""amc8 mixed c1-968: largest rectangle in the right-angle corner of an 8-12 right triangle."""
from fractions import Fraction as F
CH=[12,18,24,32,48]; I=2
def best(up,across,n=1200):
    return max((w*(up-w*F(up,across)),w) for w in (F(across*i,n) for i in range(n+1)))
assert best(8,12)==(24,6) and CH[I]==24
# four steps of (3 across, 2 down)
assert (4*3,4*2)==(12,8)
rect=lambda t:(3*t,2*(4-t))
assert rect(1)==(3,6) and 3*6==18 and rect(2)==(6,4) and 6*4==24
for i in range(0,81):
    t=F(i,20); w,h=rect(t); assert h==8-w*F(8,12) and w*h==6*t*(4-t)
    d=t-2; assert (2+d)*(2-d)==4-d*d and (d==0 or 4-d*d<4)
# fold proof: both folded slanted sides lie on ONE line through the corner, so the folded triangles cover the
# rectangle without overlapping, and leftover - rectangle = the part that sticks out
for i in range(1,40):
    x=F(12*i,40); y=8-x*F(2,3)
    slope_top=(y-(2*y-8))/x; slope_right=(y-0)/(x-(2*x-12)); assert slope_top==slope_right==F(2,3)
    left=F(1,2)*x*(8-y)+F(1,2)*(12-x)*y; rec=x*y
    out_down=max(F(0),8-2*y); out_left=max(F(0),12-2*x)           # overhang below / left
    stick=F(1,2)*out_down*out_down*F(3,2)+F(1,2)*out_left*out_left*F(2,3)
    assert rec<=24 and (rec==24)==(x==6) and left-rec==stick>=0 and (stick==0)==(x==6) and not(out_down and out_left)
assert F(8*12,2)==48 and F(48,2)==24
# traps
assert 8*4==32==CH[3] and F(12*(8-4),8)==6<8            # at height 4 the triangle is 6 wide
assert 18==CH[1]<24 and 12==CH[0]<18 and 48==CH[4]
# variant: legs 10 and 16
assert best(10,16)==(40,8) and F(10*16,2)==80 and F(16,2)==8 and F(10,2)==5
# drawn rectangles are not the best one: bank figure width 3 of 12; variant figure width 4 of 16
assert 3*6==18!=24 and F(45,180)==F(3,12) and F(90,120)==F(6,8)
assert 4*(10-4*F(10,16))==30
print('OK 24 / 40')
