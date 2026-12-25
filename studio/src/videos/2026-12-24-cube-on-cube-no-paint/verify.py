"""Cube on a cube, bottom unpainted, amc_practice_amc8_counting_template:c1-780."""
import json
b=json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json"))
Q=next(q for q in (b if isinstance(b,list) else b["questions"]) if q["id"]=="c1-780")
ch=[int(c.strip("\\()")) for c in Q["choices"]]
assert ch==[4,8,12,16,24]
N=[(1,0,0),(-1,0,0),(0,1,0),(0,-1,0),(0,0,1),(0,0,-1)]
def build(n,m):
    o=(n-m)//2; assert (n-m)%2==0
    return {(x,y,z) for x in range(n) for y in range(n) for z in range(n)}|{(x+o,y+o,z+n) for x in range(m) for y in range(m) for z in range(m)}
def clean(S,bottom_painted=False):
    out=set()
    for c in S:
        open_=[d for d in N if tuple(a+b for a,b in zip(c,d)) not in S]
        if not bottom_painted: open_=[d for d in open_ if not (d==(0,0,-1) and c[2]==0)]
        if not open_: out.add(c)
    return out
per=lambda C,h:[sum(c[2]==z for c in C) for z in range(h)]
S=build(4,2); C=clean(S)
assert len(S)==72 and len(C)==16==ch[Q["correct_index"]]
assert per(C,6)==[4,4,4,4,0,0] and all(c[0] in(1,2) and c[1] in(1,2) for c in C)
# small cube: every unit cube shows exactly two sides
for c in S:
    if c[2]>=4: assert sum(tuple(a+b for a,b in zip(c,d)) not in S for d in N[:4])==2
# solution 2
painted=S-C
assert sum(c[2]>=4 for c in painted)==8 and per(painted,4)==[12]*4 and 16-4==12 and 4*12==48 and 8+48==56==len(painted) and 72-56==16
# traps as spoken
deep={c for c in S if all(0<v<3 for v in c)}; assert len(deep)==8==ch[1] and C-deep=={c for c in C if c[2] in(0,3)}
B=clean(S,True); assert len(B)==12==ch[2] and per(B,4)[0]==0
assert per(C,1)==[4] and ch[0]==4
col={c for c in S if c[0] in(1,2) and c[1] in(1,2)}; assert len(col)==24==6*4==ch[4]
# variant
V=build(5,3); W=clean(V)
assert per(W,8)==[9]*5+[1,1,0] and len(W)==47==5*9+2
print("ok: 16 (D), variant 47")
