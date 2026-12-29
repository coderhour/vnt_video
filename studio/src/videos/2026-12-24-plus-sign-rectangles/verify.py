QID="c1-896"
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
from collections import Counter
def rects(cells):
    xs=[x for x,_ in cells]; ys=[y for _,y in cells]; out=[]
    for x in range(min(xs),max(xs)+1):
        for y in range(min(ys),max(ys)+1):
            for a in range(1,max(xs)-x+2):
                for b in range(1,max(ys)-y+2):
                    if all((x+i,y+j) in cells for i in range(a) for j in range(b)): out.append((x,y,a,b))
    return out
def cross(row,col): return {(i,col//2) for i in range(row)}|{(row//2,j) for j in range(col)}
C=cross(5,5); assert len(C)==9
# the bank figure really is this plus: 9 squares share 8 walls, so 4*9-8 = 28 distinct unit edges
edges={frozenset([(a,b),(c,d)]) for a,b,c,d in re.findall(r'x1="(\d+)" y1="(\d+)" x2="(\d+)" y2="(\d+)"',Q['figure'])}
fig={(i,j) for i in range(5) for j in range(5) if all(frozenset([(str(24+34*(i+a)),str(24+34*(j+b))),(str(24+34*(i+c)),str(24+34*(j+d)))]) in edges for a,b,c,d in((0,0,1,0),(0,1,1,1),(0,0,0,1),(1,0,1,1)))}
assert fig==C and len(edges)==4*9-8
R=rects(C); A=len(R); assert A==29==CH[Q['correct_index']]
assert all(min(a,b)==1 for *_,a,b in R)                      # none turns the corner
row=[r for r in R if all((r[0]+i,r[1]+j) in {(k,2) for k in range(5)} for i in range(r[2]) for j in range(r[3]))]
col=[r for r in R if all((r[0]+i,r[1]+j) in {(2,k) for k in range(5)} for i in range(r[2]) for j in range(r[3]))]
assert len(row)==len(col)==15 and set(row)&set(col)=={(2,2,1,1)} and set(row)|set(col)==set(R)
n=Counter(max(a,b) for *_,a,b in row); assert [n[i] for i in range(1,6)]==[5,4,3,2,1]
said('sol1-count','There are 5 single'); said('sol1-count','strip of 2 can start in 4 places. A strip of 3 can start in 3'); said('sol1-count','strip of 4 can start in 2'); said('sol1-count','5 plus 4 plus 3 plus 2 plus 1 is 15')
said('sol1-overlap','15 plus 15 is 30'); said('sol1-overlap',f'30 minus 1. That leaves {A} rectangles')
L=Counter(max(a,b) for *_,a,b in R); assert [L[i] for i in range(1,6)]==[9,8,6,4,2]
said('sol2','Single squares: 9'); said('sol2',"4 lying down and 4 standing up. That's 8"); said('sol2','3 and 3, 6. Strips of 4: 2 and 2, 4'); said('sol2',f'9 plus 8 plus 6 plus 4 plus 2 is {A}')
assert CH[0]==len(row) and CH[4]==30 and CH[2]==30-2 and CH[1]==5*5
for c,l in zip(CH,'abcde'): 
    if c!=A: said('traps',f'choice {l}, {c}')
C2=cross(3,7); assert len(C2)==9; A2=len(rects(C2)); assert A2==33==28+6-1 and A2 not in CH
assert sum(range(1,8))==28 and sum(range(1,4))==6; said('variant-sol','7 plus 6 plus 5 plus 4 plus 3 plus 2 plus 1 is 28'); said('variant-sol','3 plus 2 plus 1 is 6'); said('variant-sol','28 plus 6 is 34'); said('variant-sol',f"{A2} rectangles")
assert all(len(rects({(i,j) for i in range(3)}|{(1,k) for k in range(7)}))==33 for j in range(1,6))   # variant: same count wherever the row crosses
# the scenes: drawn squares, and every highlighted rectangle, read from Composition.tsx
src=open(D+'/Composition.tsx').read() if os.path.exists(D+'/Composition.tsx') else ''
if src:
    nums=lambda t:[int(x) for x in re.findall(r'\d+',t)]
    m=re.search(r'const PLUS: Cell\[\] = \[\.\.\.\[(.*?)\]\.map\(\(c\): Cell => \[c, 2\]\), \.\.\.\[(.*?)\]\.map\(\(r\): Cell => \[2, r\]\)\];',src)
    P=[(c,2) for c in nums(m[1])]+[(2,r) for r in nums(m[2])]; assert len(P)==9 and set(P)==C          # middle square drawn once
    m=re.search(r'const TALL: Cell\[\] = \[\.\.\.\[(.*?)\]\.map\(\(r\): Cell => \[1, r\]\), \[0, 3\], \[2, 3\]\];',src)
    T7=[(1,r) for r in nums(m[1])]+[(0,3),(2,3)]; assert len(T7)==9 and set(T7)==C2
    real=lambda q,cells:(q[0],q[2],q[1]-q[0],q[3]-q[2]) in rects(cells)
    lit=[(g,nums(q),c) for g,q,c in re.findall(r'<Rc g=\{(\w+)\} r=\{\[([\d, ]+)\]\} color=\{(\w+)\}',src)]; assert len(lit)>20
    for g,q,c in lit: assert real(q,C2 if g=='GV' else C)==(c!='RED'),(g,q,c)                      # red = not inside the plus
    assert 'rowRect = (c: number, len: number) => [c, c + len, 2, 3]' in src and 'colRect = (r: number, len: number) => [2, 3, r, r + len]' in src
    strips=[(k,2,n,1) for n in range(1,6) for k in range(6-n)]+[(2,k,1,n) for n in range(1,6) for k in range(6-n)]   # Steps: k = 0..5-len
    assert src.count('length: 6 - len')==2 and set(strips)==set(R) and len(strips)-len(set(strips))==1
    m=nums(re.search(r'const corners = (.*?);',src)[1]); assert len(m)==16
    for i in range(0,16,4):
        x0,x1,y0,y1=m[i:i+4]; assert sum((x,y) not in C for x in range(x0,x1) for y in range(y0,y1))==1   # each 2 by 2 try misses one square
print('OK',A,A2)
