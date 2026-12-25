"""verify.py for 2026-12-24-fifteen-tile-rectangle (amc_practice_amc8_number_theory_template:c1-307).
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

CH=[16,32,64,128,240]; IDX=2
def rects(n,s):
    """All rectangles with whole sides whose LARGEST exact square tile has side s and which take n of them, > 1 tile wide."""
    return [(a,b) for a in range(1,n*s+1) for b in range(a,n*s+1) if a*b==n*s*s and gcd(a,b)==s and a>s]
n,s=15,4; assert rects(n,s)==[(12,20)]; a,b=rects(n,s)[0]; assert 2*(a+b)==CH[IDX]
grids=lambda n:[(i,n//i) for i in range(1,isqrt(n)+1) if n%i==0]
say('question',f'{n} identical square tiles'); say('question',f'side {s} centimeters'); say('question','16, 32, 64, 128, or 240')
dv=[d for d in range(1,n+1) if n%d==0]; say('sol1-grid',f'divide {n} are {dv[0]}, {dv[1]}, {dv[2]} and {dv[3]}.'); assert len(dv)==4
G=grids(n); assert len(G)==2; say('sol1-grid',f'{G[0][0]} by {G[0][1]}, or {G[1][0]} by {G[1][1]}')
r,c=G[1]; say('sol1-sides',f'{r} times {s}, which is {a}'); say('sol1-sides',f'{c} times {s}, which is {b}'); say('sol1-sides',f'divide both {a} and {b}. The biggest number that does is {gcd(a,b)}')
say('sol1-add',f'{a} plus {b} is {a+b}'); say('sol1-add',f'double {a+b}, and you get… {2*(a+b)} centimeters')
e=r+c+r+c; say('sol2',f"{r}, then {c}, then {r}, then {c}. That's {e} tile edges"); say('sol2',f'{e} times {s} is… {e*s} again'); assert e*s==CH[IDX]
# traps
assert e==CH[0]; say('traps',f'Choice A, {e}, counts'); assert a+b==CH[1]; say('traps',f'Choice B, {a+b}, is {a} plus {b}')
L=(s,n*s); assert 2*sum(L)==CH[3] and gcd(*L)==s; say('traps',f'Choice D, {2*sum(L)}, '); say('traps',f'{L[0]} by {L[1]}, {2*sum(L)} around')
assert a*b==CH[4]; say('traps',f'Choice E, {a*b}, is {a} times {b}')
# variant
n,s=12,5; R=rects(n,s); assert R==[(15,20)]; a,b=R[0]; G=grids(n); assert G==[(1,12),(2,6),(3,4)]
say('variant',f'{n} identical square tiles, each with side {s}'); say('variant-answer',f'{n} is 1 times 12, 2 times 6, or 3 times 4')
x,y=2*s,6*s; assert gcd(x,y)==10; say('variant-answer',f'2 by 6 tiles is {x} by {y} centimeters. But bigger tiles, with side {gcd(x,y)}')
say('variant-answer',f'3 by 4 tiles is {a} by {b}. The biggest number that divides both is {gcd(a,b)}'); say('variant-answer',f'{a} plus {b} is {a+b}. Double it, and you get… {2*(a+b)} centimeters'); assert 2*(a+b)==70
assert [t for t in range(1,61) if 12%t==0 and 20%t==0][-1]==4; say('sol1-grid','1 by 15 is just one tile wide')
print('OK answer 64 (C), variant 70')
