"""Verify 2026-12-24-late-start-second-pass (amc_practice_amc8_arithmetic_template:c2-028): exact simulation."""
from fractions import Fraction as F
CH=[20,120,140,150,240]; CI=2
def pass_times(slow,fast,delay,n):
    """step through whole seconds after the fast runner starts; a pass = lap lead of fast crosses a whole number >= 0 from below"""
    out=[]; t=0
    lead=lambda t:F(t,fast)-F(t+delay,slow)
    k=0
    while len(out)<n:
        t+=1
        if lead(t-1)<k<=lead(t): 
            assert lead(t)==k; out.append(t); k+=1      # lands exactly on a whole second here
    return out
p=pass_times(60,40,10,2)
assert p==[20,140] and p[1]==CH[CI]
# bigger track = same times (lap times fixed); solution 1 in metres
for L in (120,240,400):
    a,b=F(L,60),F(L,40); g=b-a; assert (10*a)/g==20 and (10*a+L)/g==140
assert (F(120,60),F(120,40))==(2,3) and 120%60==0==120%40
assert 10*2==20 and 140*3==420 and 150*2==300 and F(420,120)==F(7,2) and F(300,120)==F(5,2)
# solution 2: t/40=(t+10)/60+1 -> 3t=2t+20+120
assert F(140,40)==F(150,60)+1 and 3*140==2*140+20+120 and F(20,40)==F(30,60)
# traps
assert p[0]==CH[0] and p[1]-p[0]==CH[1] and p[1]+10==CH[3] and 2*120==CH[4]
assert F(240,40)-F(240,60)==2 and F(120,40)-F(120,60)==1      # together start: 2nd pass at 240
# variant
v=pass_times(50,30,20,2); assert v==[30,105]
assert (150//50,150//30)==(3,5) and 20*3==60 and 60//2==30 and F(150,2)==75
print("ALL OK",p,v)
# figure before the pause is off-scale and carries no length label: Pia's lead is drawn as 1/4 lap, really 10/60 = 1/6
assert F(1,4) != F(10,60)
