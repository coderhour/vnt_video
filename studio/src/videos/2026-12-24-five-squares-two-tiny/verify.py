QID="c1-253"
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
BANK=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json'))
def find(o,i):
    if isinstance(o,dict):
        if o.get('id')==i and 'prompt' in o: return o
        o=list(o.values())
    if isinstance(o,list):
        for x in o:
            r=find(x,i)
            if r: return r
Q=find(BANK,QID); CH=[int(re.sub(r'\D','',c)) for c in Q['choices']]
S={s['id']:' '.join(s['lines']).lower() for s in json.load(open(D+'/narration.json'))['scenes']}
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='0 0 twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return U[n]
    if n<100: return T[n//10]+('-'+U[n%10] if n%10 else '')
    return U[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
def said(scene,text):
    "the derived numbers, put into words, must be what the narration says"
    t=re.sub(r'\d+',lambda m:w(int(m[0])),text).lower()
    assert t in S[scene],(scene,t)
near=lambda x:min(CH,key=lambda c:abs(c-x))
P=[[tuple(map(float,p.split(','))) for p in m.split()] for m in re.findall(r'points="([^"]+)"',Q['figure'])]
B=[(min(x for x,_ in p),max(x for x,_ in p),min(y for _,y in p),max(y for _,y in p)) for p in P]
u=min(b[1]-b[0] for b in B); X0=min(b[0] for b in B); Y1=max(b[3] for b in B)
assert all(abs((b[1]-b[0])-(b[3]-b[2]))<.01 for b in B)
sq=sorted((round((b[0]-X0)/u),round((Y1-b[3])/u),round((b[1]-b[0])/u)) for b in B)
# built from the two 1s only: C left of both, D under C and one 1, E left of C and D
c=1+1; d=c+1; e=c+d; W,H=e+d,e
assert sq==sorted([(0,0,e),(e,0,d),(e,d,c),(e+c,d,1),(e+c,d+1,1)])
cells=[(x+i,y+j) for x,y,s in sq for i in range(s) for j in range(s)]; assert len(cells)==len(set(cells))==W*H
A=W*H; assert A==40==CH[Q['correct_index']]
said('sol1',f'1 plus 1, so {c} tall'); said('sol1',f'{c} plus 1 is {d}'); said('sol1b',f'{c} plus {d} is {e}'); said('sol1b',f'{e} plus {d}. So the rectangle is {W} wide'); said('sol1b',f'{W} times {H}. The area is {A}')
ar=sorted(s*s for *_,s in sq); assert ar==[1,1,4,9,25] and sum(ar)==A
said('sol2',f'25 plus 9 is {25+9}. Plus 4 is {25+9+4}. Plus 1, plus 1: {A}')
assert CH[0]==25+9 and CH[1]==A-1; said('traps',f'choice a, {CH[0]}'); said('traps',f'choice b, {CH[1]}')
W9=e+c+1+1; assert W9*H==CH[3]; said('traps',f'choice d, {CH[3]}'); said('traps',f'the width {W9}: 5 plus 2 plus 1 plus 1')
assert W*6==CH[4] and 1+1+d==H; said('traps',f'choice e, {CH[4]}'); said('traps',f'6 tall: {W} times 6'); said('traps',f"1 plus 1 plus {d}. That's {H}")
top=[s for x,y,s in sq if y+s==H]; assert sorted(top)==[1,c,e]     # only one 1 on the top edge
# variant: whole width 16
k=16//W; assert k*W==16; A2=16*k*H; assert (k,k*H,A2)==(2,10,160)
said('variant-sol',f'{W} blocks make 16, so each block is {k}'); said('variant-sol',f'{H} times {k} is {k*H}'); said('variant-sol',f'16 times {k*H}. The area is {A2}')
assert sorted(x*k for *_,x in sq)==[2,2,4,6,10] and sum((x*k)**2 for *_,x in sq)==A2   # new sizes, same arrangement
# OFF-scale drawings of brief.md
w1,h1=8.3,5.2; E1=[w1*h1/(a*b) for a in(1.3,) for b in(1.3,)]; assert all(near(x)!=A for x in E1)
w2,h2=8.3,6.4; e2=16*(16*h2/w2); assert abs(e2-A2)>30
print('OK',A,A2,[round(x,1) for x in E1],round(e2))
