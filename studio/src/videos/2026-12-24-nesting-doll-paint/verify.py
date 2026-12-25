"""Nesting dolls, amc_practice_amc8_geometry_template:c1-660."""
import json
from fractions import Fraction as F
Q=next(q for q in (lambda b: b if isinstance(b,list) else b["questions"])(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"))) if q["id"]=="c1-660")
ch=[int(c.strip("\\()")) for c in Q["choices"]]
assert ch==[16,24,27,36,54]
def surface(a,b,c): return 2*(a*b+b*c+c*a)          # a real solid: a box, scaled
def paint(first,r,n):                               # paint of the n-th largest similar box
    box=[F(3),F(5),F(8)]; s0=surface(*box)
    for _ in range(n-1): box=[r*x for x in box]
    return first*surface(*box)/s0
r=F(2,3); P=[paint(81,r,n) for n in (1,2,3)]
assert P==[81,36,16] and P[2]==ch[Q["correct_index"]]==16
# patch: 3x3 little squares -> 2x2
assert 3*3==9 and 3*r==2 and 2*2==4 and F(4,9)==r**2
assert 81//9==9 and 9*4==36 and 36//9==4 and 4*4==16
# solution 2
assert r*r==F(4,9) and F(4,9)**2==F(16,81) and F(16,81)*81==16
# traps: multiplying by 2/3 k times; the right count is 2 directions x 2 steps
k={n:81*r**n for n in range(5)}
assert k[1]==54==ch[4] and k[2]==36==ch[3]==P[1] and k[3]==24==ch[1] and k[2*2]==16
assert F(81,3)==27==ch[2] and 4*4==16 and 9*9==81
# variant: halves, 320 mL, fourth-largest
V=[paint(320,F(1,2),n) for n in (1,2,3,4)]
assert V==[320,80,20,5]
# off-scale drawing before the pause: heights 100:85:72, squares/lengths never give a choice
for x in (F(85,100),F(72,100)):
    for p in (1,2,3): assert min(ch,key=lambda c:abs(c-81*x**p))!=16
print("ok: 16 (A), variant 5")
