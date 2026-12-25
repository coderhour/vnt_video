QID="c1-225"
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
def brute(W,p,k):
    "strip W x a on top, k pieces below with height b and widths summing to W, every perimeter p; quarter units"
    out=set()
    for a in range(1,4*p):
        if 2*(W+F(a,4))!=p: continue
        for b in range(1,4*p):
            b4=F(b,4); wd=F(p,2)-b4                 # each lower piece: same height, same perimeter -> same width
            if wd>0 and wd*k==W: out.add((F(a,4),b4,wd,2*(W+F(a,4)+b4)))
    return out
r=brute(10,24,2); assert len(r)==1; a,b,wd,A=map(int,r.pop()); H=a+b
assert (a,b,wd,H,A)==(2,7,5,9,38) and CH[Q['correct_index']]==A
said('sol1','Half of 24 is 12'); said('sol1',f'12 minus 10 is {a}'); said('sol1',f'each one is {wd} wide. 12 minus {wd} is {b}')
said('sol1b',f'{a} plus {b}. The large rectangle is {H} tall. 10 plus {H} is {10+H}'); said('sol1b',f'perimeter is {A}')
assert 2*24-2*wd==A; said('sol2',f'5 plus 5, 10. 2 perimeters make 48. Take away the extra 10: {A}')
assert 2*(10+b)==CH[0] and 2*(10+12)==CH[4] and 4*10==CH[3] and 3*24//2==CH[1] and 3*24==A+2*(10+b)
said('traps',f'choice a, {CH[0]}'); said('traps',f'10 by {b}'); said('traps',f'choice e, {CH[4]}'); said('traps',f'choice d, {CH[3]}'); said('traps',f'only {H} tall'); said('traps',f'choice b, {CH[1]}'); said('traps','half of 72')
r=brute(12,30,3); assert len(r)==1; a2,b2,w2,A2=map(int,r.pop()); assert (a2,b2,w2,A2)==(3,11,4,52) and A2 not in CH and 2*30-2*w2==A2
said('variant-sol',f'Half of 30 is 15. The strip is 12 wide, so it\'s {a2} tall'); said('variant-sol',f'a third of 12: {w2} wide. 15 minus {w2} is {b2}'); said('variant-sol',f"{a2} plus {b2} is {a2+b2} tall. 12 plus {a2+b2} is {12+a2+b2}. Now double it. It's {A2}")
# solution 2: strip + one lower piece = border + that piece's top and bottom, for any heights
assert all(2*(10+p)+2*(5+q)==2*(10+p+q)+2*5 for p in range(1,20) for q in range(1,20))
# OFF-scale drawings of brief.md: the width label and each piece's perimeter as rulers
def est(W,s,l,k,p): P=2*(W+s+l); return [P*1.0, p*P/(2*(W+s)), p*P/(2*(W/k+l))]
E1=est(10,2.6,4.4,2,24); E2=est(12,3.4,5.6,3,30)
assert all(near(e)!=A for e in E1),E1; assert all(abs(e-A2)>4 for e in E2),E2
print('OK',A,A2,[round(e,1) for e in E1+E2])
