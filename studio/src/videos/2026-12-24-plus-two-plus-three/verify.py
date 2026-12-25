"""verify.py for 2026-12-24-plus-two-plus-three (amc_practice_amc8_mixed_template:c1-970).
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

CH=[24,42,54,96,108]; IDX=2
def old(p,q,extra):
    """(w+p)/(l+q)=w/l gives p*l=q*w, so l=w*q/p; then q*w+p*l+p*q=extra is linear in w."""
    w=F(extra-p*q,2*q); l=w*q/p
    assert w>0 and (w+p)*l==w*(l+q) and (w+p)*(l+q)-w*l==extra; return w,l
p,q,x=2,3,42; w,l=old(p,q,x); assert w*l==CH[IDX]
assert [(F(a,2),F(b,2)) for a in range(1,200) for b in range(1,200) if (a+2*p)*b==a*(b+2*q) and (a+2*p)*(b+2*q)-a*b==4*x]==[(6,9)]
say('question',f'width grows by {p} centimeters, its length by {q}'); say('question',f'{x} square centimeters larger'); say('question','24, 42, 54, 96, or 108')
assert F(p)/w==F(q)/l and w/l==F(p,q); say('sol1-ratio',f'ratio {p} to {q}'); assert p*l==q*w; say('sol1-ratio',f'{p} lengths are the same as {q} widths')
say('sol1-strips',f'side strip is {q} across'); say('sol1-strips',f'top strip is {p} tall'); say('sol1-strips',f'{p} times {q}, which is {p*q}'); assert q*w+p*l==6*w
say('sol1-solve',f'6 widths plus {p*q} is {x}. Take away {p*q}, and 6 widths make {x-p*q}'); say('sol1-solve',f'The width is {w}. 3 widths make {3*w}, so 2 lengths make {2*l}. The length is {l}'); say('sol1-solve',f'{w} times {l}, which is… {w*l}. Choice C')
def blocks(p,q,x):
    n=F(x,p*q); k=(n-1)/2; assert (k+1)**2-k*k==n and k.denominator==1; return n,k
n,k=blocks(p,q,x); assert (k*p,k*q)==(w,l); say('sol2',f'blocks {p} centimeters tall and {q} across'); say('sol2',f'Each block has area {p*q}. The extra {x} is {n} blocks')
say('sol2',f'{n-1} are left: {k} along the top, {k} up the side'); say('sol2',f'{k} by {k} blocks. {k*k} blocks of {p*q} make… {k*k*p*q} again')
assert all(F(r*p,c*q)==F(p,q) for r in range(1,20) for c in range(1,20) if r==c) and not any(F(r*p,c*q)==F(p,q) for r in range(1,20) for c in range(1,20) if r!=c); say('sol2','as many rows as columns')
# traps
assert 4*6==CH[0] and F(4,6)==F(p,q); g=(4+p)*(6+q); say('traps',f'Choice A, {4*6}, could be 4 by 6'); say('traps',f"grows to {4+p} by {6+q}, {g}. That's only {g-24} more, not {x}")
assert x==CH[1]; say('traps',f'Choice B, {x}, is the extra area'); assert (w+p)*(l+q)==CH[3]; say('traps',f'Choice D, {(w+p)*(l+q)}, is the new area, {w+p} times {l+q}')
assert 2*w*l==CH[4]==l*(l+q); say('traps',f"Choice E, {2*w*l}, is what you'd get if you doubled"); say('traps',f'{l} by {l+q} makes {l*(l+q)}')
# variant
p,q,x=3,5,75; w,l=old(p,q,x); n,k=blocks(p,q,x); assert w*l==60 and x not in CH and 60 not in CH
say('variant',f'width grows by {p} centimeters, and its length by {q}'); say('variant',f'{x} square centimeters larger')
say('variant-answer',f'blocks {p} by {q}. Each has area {p*q}, so the extra {x} is {n} blocks'); say('variant-answer',f'{n-1} are left: {k} along the top, {k} up the side'); say('variant-answer',f"{k} by {k} blocks. That's {w} by {l}")
say('variant-answer',f'{w} times {l}, which is… {w*l} square')
# off-scale figure before the pause: old rectangle 520 x 300 px (length x width), +2 strip 40 px, +3 strip 90 px
for u in (40/2,90/3): assert near(520*300/u/u)!=CH[IDX]
print('OK answer 54 (C), variant 60')
