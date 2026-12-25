QID="c1-267"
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
from fractions import Fraction as F
# known areas by (row,col), read from the bank figure
t=[(float(x),float(y),int(v)) for x,y,v in re.findall(r'<text x="([\d.]+)" y="([\d.]+)"[^>]*>(\d+)<',Q['figure'])]
K={((0 if y<88 else 1 if y<160 else 2),(0 if x<70 else 1 if x<124 else 2)):v for x,y,v in t}
assert K=={(0,0):6,(0,1):9,(1,1):12,(1,2):20,(2,2):30}
def solve(K,top):
    h={0:F(top)};wd={}
    for _ in range(6):
        for (r,c),v in K.items():
            if r in h: wd[c]=v/h[r]
            elif c in wd: h[r]=v/wd[c]
    assert all(h[r]*wd[c]==v for (r,c),v in K.items()); return [wd[i] for i in range(3)],[h[i] for i in range(3)]
for top in (1,2,3,6,F(7,5),100):                              # any top height gives the same total: the answer is unique
    a,b=solve(K,top); assert sum(a)*sum(b)==130
    G=[[int(x*y) for x in a] for y in b]; assert G==[[6,9,15],[8,12,20],[12,18,30]]
a,b=solve(K,3); a6,b6=solve(K,6); assert a==[2,3,5] and b==[3,4,6] and a6==[x/2 for x in a] and b6==[2*x for x in b]
W,H=int(sum(a)),int(sum(b)); A=W*H; assert A==CH[Q['correct_index']]==130
R=[sum(r) for r in G]; assert R==[30,40,60]
said("sol1","3 threes, then 4 threes"); said('sol1','6: 3 twos. So the box below it is 4 twos, 8'); assert 9==3*3 and 12==4*3 and 6==3*2 and 8==4*2
said('sol1b','12 is 3 fours, and 20 is 5 fours'); said('sol1b','9 is 3 threes, and the top-right box is 5 threes: 15'); said('sol1b','20 is 2 tens, and 30 is 3 tens'); said('sol1b','8 is 2 fours, and 3 fours make 12'); said('sol1b','12 is 2 sixes, and 3 sixes make 18')
said('sol1c','6 plus 9 plus 15 is 30'); said('sol1c','8 plus 12 plus 20 is 40. 12 plus 18 plus 30 is 60'); said('sol1c',f'30 plus 40 plus 60. The whole area is {A}')
said('sol2',f'2 plus 3 plus 5, {W}. The height is 3 plus 4 plus 6, {H}'); said('sol2',f'{W} times {H} is {A}')
known=sum(K.values()); assert known==77 and A-known==53==15+8+12+18
assert (2+3+4)*H==CH[1] and (2+3+3)*H==CH[0]; said('traps',f'choice b, {CH[1]}, is 9 times 13'); said('traps',f'choice a, {CH[0]}'); said('traps','8 times 13'); said('traps',f'add up to {known}')
said('traps',f'Choice C would need empty boxes totaling {CH[2]-known}, and Choice E, {CH[4]-known}. Ours add up to {A-known}')
# variant
K2={(0,0):8,(1,0):20,(1,1):15,(2,1):9,(2,2):6}
for top in (1,2,5,F(3,7)): x,y=solve(K2,top); assert sum(x)*sum(y)==90
x,y=solve(K2,2); assert x==[4,3,2] and y==[2,5,3]; A2=90; assert A2 not in CH
said('variant','8 on top, then 20'); said('variant','15 in the middle, then 9'); said('variant','bottom-right box is 6')
said('variant-sol','8 is 2 times 4'); said('variant-sol','4 plus 3 plus 2, 9. The height is 2 plus 5 plus 3, 10'); said('variant-sol',f'2 plus 5 plus 3, 10. Now multiply. The whole area is {A2}')
# OFF-scale drawings of brief.md: each labelled box as a ruler
def est(ws,hs,K): return [v*sum(ws)*sum(hs)/(ws[c]*hs[r]) for (r,c),v in K.items()]
E1=est((2,3,6.3),(3,4,6),K); E2=est((3,3,2),(2,5,3),K2)
assert all(near(e)!=A and abs(e-A)>10 for e in E1),E1; assert all(abs(e-A2)>=9.9 for e in E2),E2
print('OK',A,A2,[round(e,1) for e in E1+E2])
