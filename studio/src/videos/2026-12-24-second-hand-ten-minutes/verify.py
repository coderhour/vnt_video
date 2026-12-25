"""Verify 2026-12-24-second-hand-ten-minutes (amc_practice_amc8_geometry_template:c1-166): exact pass times with fractions."""
from fractions import Fraction as F
from math import floor
CH=[9,10,11,59,60]; CI=0
def passes(T, minute_speed=F(1,60), start=False):
    """times t (minutes) in (0,T] when second hand (1 lap/min) and minute hand point the same way"""
    gain=1-minute_speed; out=[]; k=0 if start else 1
    while k/gain<=T: out.append(k/gain); k+=1
    return out
p=passes(10)
assert len(p)==9==CH[CI]
# independent check: positions agree at each time, and gap changes wrap exactly 9 times on a fine exact grid
for t in p: assert (t-t/60)%1==0
N=10*7*600; gap=[(F(i,4200)*F(59,60))%1 for i in range(N+1)]
assert sum(b<a for a,b in zip(gap,gap[1:]))==9 and gap[-1]!=0
# spoken: pass k comes about k seconds after minute k, one per minute mark 1..9; the 10th is late
for k,t in enumerate(passes(31),1):
    assert floor(t)==k or k>58
    late=(t-k)*60; assert abs(late-k)<F(6,10), (k,float(late))
    if k<=10: assert abs(late-k)<F(1,5)
assert passes(11)[9]>10
# solution 2
assert 10-F(10,60)==9+F(5,6) and F(10,60)==F(1,6)
# traps
assert len(passes(10,start=True))==10                 # start counted
assert len(passes(10,minute_speed=F(0)))==10          # frozen minute hand
assert len(passes(10,minute_speed=F(0),start=True))==11
assert len(passes(60))==59==60-1
assert sorted([9,10,11,59,60])==CH
# variant
v=passes(30); assert len(v)==29 and 30-F(30,60)==29+F(1,2)
assert abs((passes(31)[29]-30)*60-30)<1 and passes(31)[29]>30
# sol1: exactly one pass in each minute 1..9, none before 1:00; each catch-up about one second longer than the last
assert [floor(t) for t in p]==list(range(1,10))
lates=[(t-floor(t))*60 for t in p]; assert all(abs(b-a-1)<F(1,20) for a,b in zip(lates,lates[1:]))
print("ALL OK",len(p),len(v))
