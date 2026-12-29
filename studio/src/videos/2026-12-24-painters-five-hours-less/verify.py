"""Two painters: 6 h together, faster takes 5 h less than slower. Answer 10 (C). Variant 12 h, 7 h less: 21."""
from fractions import Fraction as F
CH=[5,8,10,12,15]; IDX=2
def solve(T,d):  # every positive root in halves up to 200, plus the exact quadratic x^2+(d-2T)x-Td=0
    r=[F(k,12) for k in range(1,2401) if F(12,k)+1/(F(k,12)+d)==F(1,T)]
    assert len(r)==1 and -T*d<0  # product of roots negative: exactly one positive root
    return r[0]
part=lambda T,x:F(T)/x
x=solve(6,5); assert x==CH[IDX]==10
tot={c:part(6,c)+part(6,c+5) for c in CH}
assert [c for c in CH if tot[c]==1]==[10]
# sol1
assert part(6,12)==F(1,2) and 12+5==17 and part(6,17)<F(1,2) and tot[12]<1
assert part(6,8)==F(3,4) and 8+5==13 and part(6,13)>F(1,4) and tot[8]>1
assert [c for c in CH if 8<c<12]==[10]                       # one choice between
assert all(tot[a]>tot[b] for a,b in zip(CH,CH[1:]))          # longer time, smaller parts: tests bracket the answer
assert part(6,10)==F(3,5) and part(6,15)==F(2,5)
# sol2: extra e, e(e+5)=36
E=[e for e in range(1,40) if e*(e+5)==36]; assert E==[4] and 4*9==36 and 6+E[0]==x
s=x+5; assert F(E[0],6)==F(6,E[0]+5)==x/s                    # fast time : slow time for the same work
assert E[0]/x==6/s and F(6)/x==(E[0]+5)/s                    # the traded parts really match
# traps
assert CH[0]==s-x and CH[0]<6 and CH[3]==2*6 and CH[4]==s
assert 2*F(6,12)==1                                          # 12 fits two equal painters
# variant
y=solve(12,7); assert y==21
E=[e for e in range(1,200) if e*(e+7)==144]; assert E==[9] and 9*16==144 and 12+9==y
assert part(12,21)==F(4,7) and part(12,28)==F(3,7)
# off-scale bars before the pauses (px): together, gap, fast
near=lambda v:min(CH,key=lambda c:abs(c-v))
for T,d,(t,g,f),a in ((6,5,(480,140,620),10),(12,7,(480,140,600),21)):
    for r in (F(f*T,t),F(f*d,g)):
        assert abs(r-a)>2
        if a==10: assert near(r)!=10
# sol2 off-scale pieces (px): 6 h, extra, extra + 5. No labelled length, used as a ruler (6 h = 300 px), reads nearest 10 (the answer)
h6,ex,ex5=300,330,440
for px in (ex,ex5,h6+ex,h6+ex5):
    assert near(px*6/h6)!=10, px
# what the scenes really draw (read from Composition.tsx)
import os,re
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'Composition.tsx')).read()
assert 'tw: 480, fw: 620, gw: 140' in src and 'tw: 480, fw: 600, gw: 140' in src and f'FW = {h6}, EW = {ex}, SW = {ex5}' in src
bars=[F(*map(F,(t+'/1').split('/')[:2])) for t in re.findall(r'frac: ([\d./ ]+), color',src)]
want=[(6,12,17),(6,8,13),(6,10,15),(6,8,13),(6,12,12),(12,21,28),(6,10,15)]  # sol1 12, 8, 10; traps B, D; variant; recap
assert bars==[F(h,t) for h,a,b in want for t in (a,b)]        # each painted part = hours shown / that painter's time
def area(d):  # painted area of a wall path: M x y H x C .. S .. H x Z
    n=[float(q) for q in re.findall(r'-?\d+',d)]
    side,(x0,y0),c=n[0],(n[2],n[1]),n[3:]
    p1,p2,p3=(c[0],c[1]),(c[2],c[3]),(c[4],c[5]); q1=(2*p3[0]-p2[0],2*p3[1]-p2[1]); q2,q3=(c[6],c[7]),(c[8],c[9])
    pts=[tuple((1-t)**3*A[k]+3*t*(1-t)**2*B[k]+3*t*t*(1-t)*C[k]+t**3*D[k] for k in (0,1))
         for A,B,C,D in (((x0,y0),p1,p2,p3),(p3,q1,q2,q3)) for t in (i/500 for i in range(501))]
    return abs(sum((b[1]-a[1])*((a[0]+b[0])/2-side) for a,b in zip(pts,pts[1:])))
slow,fast=(area(d) for d in re.findall(r'<path d="(M[^"]+Z)" fill="#(?:ffe2b5|b7a8ff)"',src))
assert fast+slow<.8*1120*520                                  # clearly unfinished, so no "6 hours" picture
wall=5/(fast/slow-1); assert near(wall)!=10 and abs(wall-10)>2  # the split read as speeds must not give the answer
print('OK',x,y)
