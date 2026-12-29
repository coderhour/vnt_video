"""Checks the answer, the variant and every number the narration says (numbers are computed, then looked up in the script)."""
import json,os
from fractions import Fraction as F
B,Q='amc_practice_amc8_arithmetic_template','c1-399'
q=next(x for x in (lambda d:d if isinstance(d,list) else d.get('questions') or [y for v in d.values() if isinstance(v,list) for y in v if isinstance(y,dict)])(json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{B}.json'))) if x.get('id')==Q)
N=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))
S={s['id']:' '.join(s['lines']).lower() for s in N['scenes']}
U='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    n=F(n); assert n.denominator==1,n; n=int(n)
    if n<20: return U[n]
    if n<100: return T[n//10]+('-'+U[n%10] if n%10 else '')
    return U[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
def says(scene,text,*n):
    t=text.format(*[x if isinstance(x,str) else w(x) for x in n]).lower(); assert t in S[scene],(scene,t)
def frac(s):
    s=s.replace('\\(','').replace('\\)','')
    if 'frac' in s: a,b=s.split('{')[1:]; return F(int(a.split('}')[0]),int(b.split('}')[0]))
    return F(s)
C=[frac(c) for c in q['choices']]; key=C[q['correct_index']]
def water(V,j,p,n):
    W=[V*(1-j)]
    for _ in range(n): W.append(W[-1]*(1-F(p,V)))
    return W
first=lambda W,g:next(i for i,x in enumerate(W) if x<g)
W=water(12,F(1,3),3,8); assert W[:5]==[8,6,F(9,2),F(27,8),F(81,32)] and first(W,3)==4==key
J=[F(4)]
for _ in range(8): J.append(J[-1]*F(3,4)+3)
assert all(a+b==12 for a,b in zip(W,J)) and next(i for i,x in enumerate(J) if x>F(3,4)*12)==4
says('sol1-water','two thirds of twelve is {}',W[0]); says('sol1-water','one quarter of twelve is {}',12*F(1,4))
says('sol1-steps','one quarter of {} is {}. {} cups',W[0],W[0]/4,W[1]); assert W[1]/4==F(3,2) and W[2]==4+F(1,2) and W[3]==3+F(3,8)>3
says('sol1-steps','is three and three eighths'); assert F(5,2)<W[4]<F(13,5)<3      # "just over two and a half"
assert J[1]==6 and J[0]*F(3,4)==3 and J[1]*F(3,4)==F(9,2) and J[2]==F(15,2) and J[3]==8+F(5,8)<9 and F(94,10)<J[4]<F(19,2)
says('sol2','three plus three is {} cups',J[1]); says('sol2','eight and five eighths')
# traps
assert next(n for n in range(9) if 4+3*n>9)==C[0]==2 and 4+3+3==10
assert next(n for n in range(9) if 8-2*n<3)==C[1]==3 and [8-2*n for n in range(4)]==[8,6,4,2]
assert first(W,W[0]/4)==C[3]==5 and W[0]/4==2 and C[4]==6>4
# variant
X=water(16,F(1,4),8,6); assert X[:4]==[12,6,3,F(3,2)] and 16*F(1,8)==2 and first(X,2)==3
says('variant-answer','{} at the start, then {}, {}, one and a half',*X[:3]); says('variant-answer','one eighth of sixteen is {}',2)
# drawn levels: bar widths and goal lines in Composition.tsx, 100 px per cup (75 in the variant)
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'Composition.tsx')).read()
import re
def part(a): return src.split(f'const {a}: SceneComponent')[1].split('SceneComponent')[0]
steps=part('SolSteps'); assert re.findall(r'<BarRow .*? w=\{([\d.]+)\}',steps)==[repr(float(100*x)).removesuffix('.0') for x in W[:5]] and 'line = X0 + 300;' in steps
s2=part('Sol2'); assert [F(a) for a in re.findall(r"jb\(\d, '[^']+', w\([^)]*\), ([\d.]+)",s2)]==[100*x for x in J[:5]] and 'line = X0 + 900;' in s2
va=part('VarAnswer'); assert [F(a) for a in re.findall(r'<BarRow .*? w=\{([\d.]+) \* U\}',va)]==X[:4] and 'line = X0 + 2 * U;' in va and 'U = 75;' in va
wa=part('SolWater'); assert 'bw = 800 *' in wa and 'line = X0 + 300;' in wa and 'left: X0 + 800, top: BY, width: 400' in wa and W[0]==8 and J[0]==4
rc=part('Recap'); assert '[800, 600, 450, 337.5, 253.125]' in rc and 'line = X0 + 300;' in rc
print('OK')
