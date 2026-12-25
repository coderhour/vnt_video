"""Checks for amc_practice_amc8_arithmetic_template:c2-195: brute force, every number and trap the narration states, and the variant."""
import json,os,sys
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
C=[4, 6, 7, 9, 12]   # bank choices
I=0   # bank correct_index
N=json.load(open(HERE+'/narration.json'))
LINES=[N.get('captions',{}).get(l) or tts.caption(l,True) for s in N['scenes'] for l in s['lines']]
def has(*parts):
    """each computed string is really spoken (captions with digits)"""
    for p in parts:
        p=p.replace(' + ',' plus ').replace(' × ',' times ')
        assert any(p in l for l in LINES), 'not in narration: '+p

def rates(p,q):
    (a,b),(c,d)=p,q; D=a*d-b*c; assert D     # unique solution of a·x+b·y=1, c·x+d·y=1
    x,y=F(d-b,D),F(a-c,D); assert a*x+b*y==1==c*x+d*y and x>0 and y>0
    return x,y
x,y=rates((3,6),(5,2)); A,B,T=1/x,1/y,1/(x+y)
assert (A,B,T)==(6,12,4) and C[I]==T
w=x/y; assert w==2 and (5-3)*x==(6-2)*y
assert 3*w==6 and 3*w+6==B and w+1==3 and B/(w+1)==T and 5*w==10 and 5*w+2==B
has(f"the whole job is {B} Ben hours", f"{T} hours!", f"Ann's 5 hours are worth {5*w}, + Ben's 2. That's {B} again!", f"Ann's 3 hours become {3*w} hours of Ben")
assert x==F(2,12) and x+y==F(3,12)==F(1,4)
assert [C[1],C[4],C[3],C[2]]==[A,B,3+6,5+2]; has(f"Choice B, {A}", f"Choice E, {B}", f"Choice D, {3+6}", f"Choice C, {5+2}")
assert [c for c in C if c<A]==[T]
x,y=rates((2,14),(4,8)); w=x/y; assert w==3 and 14-8==6==2*w and 2*w+14==1/y==20 and 1/(x+y)==5
has(f"replace {14-8} hours of Dia", f"the job is {1/y} Dia hours", f"{1/(x+y)} hours!")
# pre-pause drawing: every work block has the same width whoever works; no job bar, so nothing measures "together"

print('all checks pass')
