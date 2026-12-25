"""Verify amc_practice_amc8_mock_test_template:c2-040 (glasses 40% -> 30% when boys join)."""
from fractions import Fraction as F
CH=[10,15,20,30,40]; IDX=2; pc=lambda a,b:F(100*a,b)
splits=[(g,60-g) for g in range(61) if 30*g+60*(60-g)==40*60]; assert splits==[(40,20)]
g,b=splits[0]; w=F(30*g+60*b,100); assert w==24
J=[x for x in range(1,2000) if pc(w,60+x)==30]; assert J==[20]==[CH[IDX]]
# solution 1 as spoken (never needs the split)
assert F(10*60,100)==6 and 4*6==24==w and F(24,3)==8 and 10*8==80 and 80-60==20
# extra: the split check
assert (40-30,60-40)==(10,20) and g==2*b and F(30*40,100)==12==F(60*20,100) and 12+12==24
# solution 2
assert 60+10==70 and abs(pc(24,70)-34)<F(1,2) and 60+15==75 and pc(24,75)==32 and pc(24,80)==30
s=[pc(24,60+x) for x in range(0,60)]; assert all(p>q for p,q in zip(s,s[1:])) and pc(24,90)<30 and pc(24,100)<30
# traps
assert 40-30==CH[0] and CH[3]==30 and g==CH[4]
# variant
h=F(35*80,100); assert h==28 and F(10*80,100)==8 and 3*8==24 and F(5*80,100)==4 and 24+4==28
assert [x for x in range(1,2000) if pc(h,80+x)==20]==[60] and 5*28==140 and 140-80==60 and F(20,100)==F(1,5)
print('OK',20,60)
