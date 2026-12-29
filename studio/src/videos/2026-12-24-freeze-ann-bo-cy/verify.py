"""Checks for amc_practice_amc8_mock_test_template:c2-037: simulated race, every spoken number and trap, the variant."""
import json,os,sys
from itertools import product
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(HERE+'/narration.json'))
SC={s['id']:[N['captions'].get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def has(scene,*parts):
    """each computed string is really spoken in that scene (captions with digits)"""
    for p in parts: assert any(p in l for l in SC[scene]), f'not in {scene}: {p}'
C=[5,35,40,45,60]; I=2
def race(L,g1,g2):
    """positions of all three when the first finishes, from the two finish-moment gaps"""
    v1=F(1); v2=v1*(L-g1)/L          # 2nd is g1 back when the 1st finishes (time L)
    v3=v2*(L-g2)/L                   # 3rd is g2 back when the 2nd finishes
    t1=L/v1; t2=L/v2
    assert L-v2*t1==g1 and v2*t2-v3*t2==g2
    return v2*t1, v3*t1, v2, v3
b,c,vb,vc=race(100,20,25); gap=100-c
assert gap==C[I]==40 and (b,c)==(80,60)
has('sol1-freeze',f'he has run {b}'); assert 100-25==75; has('sol1-ratio','Cy is 25 behind, so Cy has run 75','Divide both by 25','every 4 meters Bo runs, Cy runs 3'); assert vc/vb==F(75,100)==F(3,4)
g=b/4; assert g==20 and g*3==c
has('sol1-answer',f'{b} meters are {g} groups of 4',f'{g} groups of 3',f"That's {c} meters",f'{gap} meters!')
# solution 2: Bo-Cy gap as a function of Bo's distance x
h=lambda x:x-x*vc/vb
assert h(0)==0 and h(100)==25 and all(h(4*k)==k for k in range(26)) and h(b)==20 and h(b)+20==gap
has('sol2','reaches 25 meters','100 is 4 times 25',f'{b} divided by 4 is {h(b)}',f"That's {gap} again")
# traps
assert C[3]==20+25 and C[0]==25-20 and C[4]==c and 100-C[1]==65; has('traps','put Cy at 65','D, 45','A, 5','E, 60','B, 35')
# variant
b,c,vb,vc=race(60,12,10); assert (b,c,60-c)==(48,40,20) and vc/vb==F(5,6) and 48==8*6 and 40==8*5
has('variant-answer',f"That's {b} meters",'Ivy has run 50','8 groups of 6','8 groups of 5, which is 40',f'{60-c} meters!')
# pre-pause drawing (must match G1, G2 and shares() in Composition.tsx): the longer gap is drawn longer, and no reading
# (gap 1 as ruler, gap 2 as ruler, whole lane) lands on the answer
src=open(HERE+'/Composition.tsx').read()
assert 'const G1 = 0.17, G2 = 0.37;' in src and '[0.42, 0.17]' in src
readings=lambda L,m1,m2,g1,g2: (m1*(g1+g2)/g1, m2*(g1+g2)/g2, L*(g1+g2))
g1,g2=F(17,100),F(37,100); assert g1<g2
for r in readings(100,20,25,g1,g2): assert min(C,key=lambda x:abs(x-r))!=40, r
g1,g2=F(42,100),F(17,100); assert g1>g2
for r in readings(60,12,10,g1,g2): assert abs(r-20)>=3, r
print('all checks pass')
