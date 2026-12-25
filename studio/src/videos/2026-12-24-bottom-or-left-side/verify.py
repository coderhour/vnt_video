"""verify.py for 2026-12-24-bottom-or-left-side (amc_practice_amc8_mixed_template:c1-569).
Derives the answer, the variant and every trap from the question's data, then checks the derived numbers against the
spoken lines (say() looks them up in the captions of narration.json)."""
import json,os,sys
from fractions import Fraction as F
from math import gcd,hypot,isqrt,isclose
H=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,H+'/../../../../.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(H+'/narration.json')); C=N.get('captions',{})
TEXT={s['id']:' '.join(C.get(l) or tts.caption(l,True) for l in s['lines']) for s in N['scenes']}
def say(scene,t): assert t in TEXT[scene],(scene,t,TEXT[scene])
near=lambda m:min(CH,key=lambda c:abs(c-m))

CH=[F(3,8),F(1,2),F(9,16),F(5,8),F(3,4)]; IDX=3
def prob(W,H):
    """Exact share with y < x, by integrating over unit columns (the line y=x is straight inside each one)."""
    tot=F(0)
    for x in range(W): tot+=F(min(x,H)+min(x+1,H),2)
    return tot/(W*H)
def grid(W,H,k=60): # independent midpoint count with real distances to the two sides
    n=t=0
    for i in range(W*k):
        for j in range(H*k):
            left,bottom=2*i+1,2*j+1; n+=(bottom<left)+.5*(bottom==left); t+=1
    return n/t
W,H=8,6; assert prob(W,H)==CH[IDX]; assert isclose(grid(W,H),5/8)
say('question',f'{W} units wide and {H} units tall'); say('question','3 over 8, 1 over 2, 9 over 16, 5 over 8, or 3 over 4')
for t in range(H+1): assert min(t,H)==t      # (t,t) is a tie and stays in the rectangle up to t=H
say('sol1-line',f'At {H} across and {H} up, the line reaches the top, {W-H} units before the right corner')
x,y=5,1; assert y<x; say('sol1-side',f'{x} across and {y} up'); say('sol1-side',f"It's {y} from the bottom and {x} from the left")
sq=H*H; tri=sq//2; full=W*H; win=full-tri
say('sol1-area',f'half of a {H} by {H} square. Half of {sq} is {tri}'); say('sol1-area',f'{W} times {H}, which is {full}. Take away {tri}, and {win} is left')
g=gcd(win,full); say('sol1-area',f"{win} over {full}. Divide both by {g}, and that's… {win//g} over {full//g}. Choice D"); assert F(win,full)==CH[IDX]
st=(W-H)*H; say('sol2',f'a {H} by {H} square, and a strip {W-H} wide'); say('sol2',f"Half the square is {tri}, and the strip is {W-H} times {H}, which is {st}. That's {tri+st} out of {full}"); assert tri+st==win
assert all(y<H<=x for x in range(H,W+1) for y in range(H))  # strip: bottom always closer
# traps
assert F(tri,full)==CH[0]; say('traps',f'Choice A, 3 over 8, is {tri} over {full}')
assert F(1,2)==CH[1] and W!=H; say('traps',f'that corner is {W} across and only {H} up')
assert CH[2]*full==27; say('traps',f'Choice C, 9 over 16, would be {CH[2]*full} out of {full}. We need {win}')
assert F(sq,full)==CH[4]; say('traps',f"Choice E, 3 over 4, is what you'd get if you took the whole {H} by {H} square. That's {sq} out of {full}")
# variant
W2,H2=10,4; v=prob(W2,H2); assert v==F(4,5) and isclose(grid(W2,H2),.8); t2=H2*H2//2; f2=W2*H2; w2=f2-t2; g=gcd(w2,f2)
say('variant',f'{W2} units wide and {H2} units tall'); say('variant-answer',f'top at {H2} across, {H2} up'); say('variant-answer',f"half of a {H2} by {H2} square. That's {t2}")
say('variant-answer',f"rectangle is {f2}. Take away {t2}, and {w2} is left. So it's {w2} over {f2}. Divide both by {g}, and that's… {w2//g} over {f2//g}.")
# off-scale figure before the pause: 800 x 480 px
m=1-F(480,2*800); assert near(m)!=CH[IDX],m
print('OK answer 5/8 (D), variant 4/5')
