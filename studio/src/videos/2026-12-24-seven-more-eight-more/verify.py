"""verify.py for 2026-12-24-seven-more-eight-more (amc_practice_amc8_mock_test_template:c2-482).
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

CH=[17,30,34,60,68]; IDX=2
def widths(p,q):
    """All positive real w with w^2+(w+p)^2=(w+q)^2, i.e. w^2-2(q-p)w-(q^2-p^2)=0. One root is positive (product of roots < 0)."""
    B,K=2*(q-p),q*q-p*p; assert K>0
    D=B*B+4*K; r=isqrt(D); assert r*r==D
    w=F(B+r,2); assert B-r<0; assert w*w+(w+p)**2==(w+q)**2; return w
p,q=7,8; w=widths(p,q); l,d=w+p,w+q; assert [k for k in range(1,1000) if k*k+(k+p)**2==(k+q)**2]==[5]; assert 2*(w+l)==CH[IDX]
say('question',f'length is {p} more than its width. Its diagonal is {q} more than its width'); say('question','17, 30, 34, 60, or 68')
assert q-p==1 and all((k+1)**2-k*k==k+(k+1) for k in range(100))
say('sol1-gap',f"That's w plus {p}, and w plus {q}. Together, 2w plus {p+q}"); say('sol1-solve',f'w² equals 2w plus {p+q}. Take away 2w')
say('sol1-solve',f'And it equals {p+q}')
say('sol1-solve',f'{w} times {w-2} is {p+q}, and {w-2} is 2 less than {w}. So w is {w}')
g=lambda x:x*(x-2); assert all(g(F(i,50))<15 for i in range(1,250)) and all(g(F(i,50))>15 for i in range(251,3000))
say('sol1-answer',f'the length is {l}. Add {q}, and the diagonal is {d}'); say('sol1-answer',f'{w*w} plus {l*l} is {d*d}, {d}²'); say('sol1-answer',f'{w} plus {l} is {w+l}, and twice that is… {2*(w+l)}. Choice C')
assert 9+16==25 and 4-3==1; say('sol2','Try 3, 4, 5. The length, 4, is only one more than 3'); say('sol2',f'Try {w}, {l}, {d}. {l} is {l-w} more than {w}, and {d} is {d-w} more'); say('sol2',f'{w} plus {l}, doubled, is… {2*(w+l)} again')
# traps
assert w+l==CH[0]; say('traps',f'Choice A, {w+l}, is {w} plus {l}'); assert w+l+d==CH[1]; say('traps',f"Choice B, {w+l+d}, is what you'd get if you added {w}, {l} and {d}")
assert w*l==CH[3]; say('traps',f'Choice D, {w*l}, is {w} times {l}'); assert 4*(w+l)==CH[4]; say('traps',f'Choice E, {4*(w+l)}, doubles the perimeter')
# variant
p,q=17,18; w=widths(p,q); l=w+p; assert (w,l,w+q)==(7,24,25); say('variant',f"length is {p} more than its width. Its diagonal is {q} more")
say('variant-answer',f"w² is w plus {p}, plus w plus {q}. That's 2w plus {p+q}"); say('variant-answer',f"2 less is {p+q}. {w} times {w-2}. So the width is {w}. Add {p}, and the length is {l}"); assert w*(w-2)==p+q
say('variant-answer',f'{w} plus {l} is {w+l}. Double it, and you get… {2*(w+l)}.'); assert 2*(w+l)==62
# off-scale figure before the pause: 640 x 440 px; rulers "7 more" and "8 more"
L,W=640,440; D=hypot(L,W)
for u in ((L-W)/7,(D-W)/8): assert near(2*(L+W)/u)!=CH[IDX]
print('OK answer 34 (C), variant 62')
