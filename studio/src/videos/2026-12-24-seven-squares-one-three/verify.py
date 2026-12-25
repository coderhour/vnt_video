QID="c1-218"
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
# --- the tiling, read from the bank figure (y up, origin bottom-left)
P=[[tuple(map(float,p.split(','))) for p in m.split()] for m in re.findall(r'points="([^"]+)"',Q['figure'])]
B=[(min(x for x,_ in p),max(x for x,_ in p),min(y for _,y in p),max(y for _,y in p)) for p in P]
X0=min(b[0] for b in B); Y1=max(b[3] for b in B); lab={int(t):(float(x),float(y)) for x,y,t in re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*>(\d+)<',Q['figure'])}
inside=lambda b,p:b[0]<p[0]<b[1] and b[2]<p[1]<b[3]
u=next(b[1]-b[0] for b in B if inside(b,lab[1]))
sq=sorted((round((b[0]-X0)/u),round((Y1-b[3])/u),round((b[1]-b[0])/u),round((b[3]-b[2])/u)) for b in B)
assert len(sq)==7 and all(a==b for *_,a,b in sq)
sq=[(x,y,s) for x,y,s,_ in sq]; assert sq==[(0,0,4),(0,4,5),(4,0,3),(4,3,1),(5,3,2),(5,5,2),(5,7,2)],sq
def tiles(sq):
    W=max(x+s for x,y,s in sq);H=max(y+s for x,y,s in sq); c=[(x+i,y+j) for x,y,s in sq for i in range(s) for j in range(s)]
    assert len(c)==len(set(c))==W*H; return W,H
# independent solve: same picture, unknown sides, only tiny=t and corner=b given, k squares stacked on the corner's right part
def solve(t,b,k):
    left,stack=b+t,b-t; big=left+t
    assert left+big==b+k*stack and left+b==big+stack      # both heights, both widths agree
    s=[(0,0,left),(left,0,b),(left,b,t),(0,left,big)]+[(left+t,b+i*stack,stack) for i in range(k)]
    return s,tiles(s)
s,(W,H)=solve(1,3,3); assert sorted(s)==sq and (W,H)==tiles(sq)
A=2*(W+H); assert (W,H,A)==(7,9,32) and CH[Q['correct_index']]==A
left,big,st=4,5,2
said('sol1',f'3 plus 1 is {left}'); said('sol1',f'{left} plus 1 is {big}'); said('sol1b',f'3 minus 1 is {st}')
said('sol1c',f"{left} plus 3. That's {W} wide"); said('sol1c',f"{left} plus {big}. That's {H} tall"); said('sol1c',f'{W}, plus {H}, plus {W}, plus {H}'); said('sol1c',f'makes {A}')
assert 3+3*st==H; said('sol2',f'3, plus 2, plus 2, plus 2 is {H}'); said('sol2',f'{W} plus {H} is {W+H}, and twice {W+H} is {A}')
# traps
assert 2*(W+big)==CH[0]; said('traps',f'choice a, {CH[0]}'); said('traps',f'{W} by {big}')
assert 4*W==CH[1] and 4*H==CH[3]; said('traps',f'choice b, {CH[1]}, makes both sides {W}. choice d, {CH[3]}, makes both sides {H}')
assert CH[4]//2==20!=W+H; said('traps',f'choice e, {CH[4]}, would need the width and height to add up to {CH[4]//2}. Ours add up to {W+H}')
# variant
s2,(W2,H2)=solve(1,5,2); assert len(s2)==6 and (W2,H2)==(11,13); A2=2*(W2+H2); assert A2==48 and A2 not in CH
said('variant-sol',f'6 plus 5, {W2}'); said('variant-sol',f'5 plus 4 plus 4, {H2}'); said('variant-sol',f"{W2} plus {H2} is {W2+H2}. Now double it. It's {A2} all"); said('variant-sol','6 plus 7 is 13')
for sc in('intro','question','asked'): assert w(A) not in S[sc].replace('twenty-eight, thirty-two, thirty-six','')
# OFF-scale drawings of brief.md: a labelled square used as a ruler never lands nearest the answer
def est(W,H,side,label): return 2*(W+H)*label/side
E1=[est(7.8,10,3.6,3),est(7.8,10,1.4,1)]; E2=[est(12,14,6.2,5),est(12,14,6.0,5),est(12,14,1.8,1)]
assert all(near(e)!=A for e in E1),E1; assert all(abs(e-A2)>4 for e in E2),E2
print('OK',A,A2,[round(e,1) for e in E1+E2])
