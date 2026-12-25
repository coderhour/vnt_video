"""Checks for amc_practice_amc8_arithmetic_template:c2-140: brute force, every number and trap the narration states, and the variant."""
import json,os,sys
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
C=[10, 18, 19, 20, 28]   # bank choices
I=4   # bank correct_index
N=json.load(open(HERE+'/narration.json'))
LINES=[N.get('captions',{}).get(l) or tts.caption(l,True) for s in N['scenes'] for l in s['lines']]
def has(*parts):
    """each computed string is really spoken (captions with digits)"""
    for p in parts:
        p=p.replace(' + ',' plus ').replace(' × ',' times ')
        assert any(p in l for l in LINES), 'not in narration: '+p

def run(L,g1,g2):
    # speeds from the finish-line gaps, then the third race by time
    va=F(1); vb=va*F(L-g1,L); vc=vb*F(L-g2,L); t=L/va
    return vb*t, vc*t, L-vc*t
b,c,gap=run(100,10,20); assert gap==C[I]==28
has(f"Ben has run 10 less: {b}", f"That's {c} meters", f"{gap} meters!", f"take {c} away from 100")
k=b/10; e=F(80,100)*10; assert k*e==c; has(f"That's {k} groups of 10", f"Cy has run {k} groups of {e}", f"for every 10 meters Ben runs, Cy runs {e}")
assert 10+20==30 and 30 not in C; has("give 30")
has(f"Cy is just {b-c} behind him", f"10 + {b-c} is {gap}")
# ratios
from math import gcd,lcm
r1=(100//gcd(100,90),90//gcd(100,90)); r2=(100//gcd(100,80),80//gcd(100,80)); assert (r1,r2)==((10,9),(5,4))
m=lcm(r1[1],r2[0]); x=r1[0]*m//r1[1]; z=r2[1]*m//r2[0]; assert (x,m,z)==(50,45,36) and 2*x==100 and 2*z==c
has(f"{x} to {m}", f"{m} to {z}", f"while Ana runs {x} meters, Cy runs {z}")
has(f"Ana runs {2*x}, and Cy runs {2*z}. The gap is {2*x-2*z} again")
# traps
assert [v for v in C if v>20]==[28]
assert C[0]==100-b and C[3]==20 and C[1]==b-c and C[2]==run(100,10,10)[2]
b,c,gap=run(50,10,5); assert (b,c,gap)==(40,36,14); has(f"Eli has swum {b} meters", f"4 groups of 9: {c} meters", f"{gap} meters!")
assert F(45,50)*10==9 and b==4*10
# pre-pause drawing: both gaps drawn 0.15 of a broken track, so neither gap label works as a ruler for the sum
d=F(15,100); assert [g/d*2*d for g in (10,20)]==[20,40] and all(abs(v-28)>=8 for v in (20,40))

print('all checks pass')
