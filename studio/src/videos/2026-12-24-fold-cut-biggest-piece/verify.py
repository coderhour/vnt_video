"""verify.py for 2026-12-24-fold-cut-biggest-piece (amc_practice_amc8_geometry_template:c1-947).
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

CH=[24,28,32,36,48]; IDX=2
def pieces(w,h):
    """Folded w by h, fold on x=0, cut (0,h)-(w,0). Two layers (x>=0 and mirror); glue parts sharing a stretch of the fold."""
    parts=[]
    for sx in (1,-1):
        for tri in ([(0,0),(w,0),(0,h)],[(w,0),(w,h),(0,h)]): parts.append([(sx*x,y) for x,y in tri])
    per=lambda p:sum(hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]) for i in range(3))
    area=lambda p:abs(sum(p[i-1][0]*p[i][1]-p[i][0]*p[i-1][1] for i in range(3)))/2
    onfold=lambda p:(lambda ys:max(ys)-min(ys) if len(ys)>1 else 0)([y for x,y in p if x==0])
    glued=[p for p in parts if onfold(p)>0]; loose=[p for p in parts if onfold(p)==0]
    assert len(glued)==2 and len(loose)==2
    out=[(sum(map(area,glued)),sum(map(per,glued))-2*onfold(glued[0]))]+[(area(p),per(p)) for p in loose]
    assert isclose(sum(a for a,_ in out),2*w*h)
    return sorted(out,reverse=True)
def flood(w,h,k=8):
    """Independent check: count pieces and areas on a fine grid of the open sheet."""
    cells={(i,j):(j+.5)/k*w+abs((i+.5)/k)*h-w*h for i in range(-w*k,w*k) for j in range(h*k)}
    cells={c:v>0 for c,v in cells.items() if abs(v)>1e-9 and abs(v)>max(w,h)/k}
    seen=set(); sizes=[]
    for c in cells:
        if c in seen: continue
        st=[c]; seen.add(c); n=0
        while st:
            i,j=st.pop(); n+=1
            for d in ((i+1,j),(i-1,j),(i,j+1),(i,j-1)):
                if d in cells and d not in seen and cells[d]==cells[c]: seen.add(d); st.append(d)
        sizes.append(n)
    return sorted(sizes,reverse=True)
W,Ht=12,8; w=W//2
P=pieces(w,Ht); assert P[0][0]==2*P[1][0]==2*P[2][0]; assert P[0][1]==CH[IDX]==32
f=flood(w,Ht); assert len(f)==3 and f[0]>1.8*f[1]
say('question',f'a {W} by {Ht} rectangle'); say('question',f'this {w} by {Ht} rectangle'); say('question','24, 28, 32, 36, or 48')
c=isqrt(w*w+Ht*Ht); assert c*c==w*w+Ht*Ht
say('sol1-cut',f'{w}² plus {Ht}²: {w*w} plus {Ht*Ht} is {c*c}'); say('sol1-cut',f'square root of {c*c} is {c}')
say('sol1-add',f'{c} plus {c} plus {W} is… {2*c+W}. Choice C')
one=w+Ht+c-Ht; say('sol2',f"The cut is {c} and the bottom is {w}. That's {one}."); assert 2*one==P[0][1]; say('sol2',f'{2*one} again')
# traps
A=w+Ht+c; assert A==CH[0]==P[1][1]; say('traps',f'Choice A, {A}, is {w} plus {Ht} plus {c}')
B=2*(w+Ht); assert B==CH[1]; say('traps',f'Choice B, {B}, goes around the folded {w} by {Ht}')
D=2*c+2*Ht; assert D==CH[3]; say('traps',f'Choice D, {D}, '); say('traps',f'two {Ht}s make a base of {2*Ht}, with 2 sides of {c}')
E=2*A; assert E==CH[4]==P[0][1]+2*Ht; say('traps',f'Choice E, {E}, '); say('traps',f"the 2 triangles of the big piece, {A} each")
# variant
W2,H2=24,5; w2=W2//2; c2=isqrt(w2*w2+H2*H2); assert c2*c2==w2*w2+H2*H2
V=pieces(w2,H2)[0][1]; assert V==50 and len(flood(w2,H2,4))==3
say('variant',f'A {W2} by {H2} rectangle is folded in half, into a {w2} by {H2}')
say('variant-answer',f"{w2}² plus {H2}² is {w2*w2} plus {H2*H2}. That's {c2*c2}, which is {c2}². So the cut is {c2}")
say('variant-answer',f'2 sides of {c2}, and a bottom of {W2}. {2*c2} plus {W2} is… {2*c2+W2}.')
# off-scale figure before the pause: folded 6 by 8 drawn as a 360 x 360 square
px=py=360; d=hypot(px,py)
for u in (px/w,py/Ht):
    for m in (2*d/u+W,(2*d+2*px)/u): assert near(m)!=CH[IDX],m
assert str(V) not in ' '.join(TEXT[x] for x in ('variant','try2'))+TEXT['variant-answer'].rsplit('…',1)[0]  # answer not heard before its reveal
assert P[1][0]==P[2][0]==w*Ht/2  # the four layers are equal triangles
print('OK answer 32 (C), variant 50')
