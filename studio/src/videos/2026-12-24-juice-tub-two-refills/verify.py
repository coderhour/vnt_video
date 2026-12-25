"""Checks the answer, the variant and every number the narration says (numbers are computed, then looked up in the script)."""
import json,os
from fractions import Fraction as F
B,Q='amc_practice_amc8_arithmetic_template','c1-350'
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
def run(V,j,steps):           # steps: (cups out = cups in, is the refill juice?) -> juice after pour, after refill
    log=[F(j)]
    for p,ju in steps:
        j=F(j)*(1-F(p,V)); log.append(j); j+=p*ju; log.append(j)
    return log
J=run(40,F(3*40,8),[(8,0),(10,1)]); W=run(40,F(5*40,8),[(8,1),(10,0)])
assert J==[15,12,12,9,19] and J[-1]/40==key==F(19,40) and all(a+b==40 for a,b in ((J[0],W[0]),(J[2],W[2]),(J[4],W[4])))
says('sol1-start','{} cups over {} parts is {} cups each',40,8,40//8); says('sol1-start','three times five, {} cups',J[0])
assert F(8,40)==F(1,5) and F(10,40)==F(1,4)
says('sol1-first','one fifth of {} is {}. {} minus {} leaves {}',J[0],J[0]/5,J[0],J[0]/5,J[1])
says('sol1-second','one quarter of {} is {}',J[2],J[2]/4); says('sol1-second','{} minus {} leaves {}',J[2],J[2]/4,J[3])
says('sol1-second','{} plus {}',J[3],10); says('sol1-second','{} of the forty cups',J[4])
says('sol2','{} minus {} is {}',40,J[0],W[0]); says('sol2','one fifth of the water, {} cups. {} plus eight new cups is {}',W[0]/5,W[1],W[2])
says('sol2','one quarter of that, {} cups. {} are left',W[2]/4,W[3]); says('sol2','{} cups of water plus {} cups of juice',W[4],J[4])
# traps
assert C[0]==J[3]/40==F(9,40) and C[1]==J[2]/40==F(3,10) and C[4]==(J[2]+10)/40==F(11,20)
says('traps','three tenths is {} out of forty',J[2]); says('traps','eleven twentieths is {} out of forty',J[2]+10); says('traps','took {} cups of juice away',J[2]-J[3])
assert C[3]*40==20 and 20-10==J[3]+1 and C[3]*40-J[4]==1
# variant
says('variant-answer','is {} parts, {} cups each. so we start with {} cups',1+3,F(24,4),F(24,4))
X=run(24,F(24,4),[(8,0),(6,1)]); assert X==[6,4,4,3,9] and X[-1]/24==F(3,8) and F(8,24)==F(1,3) and F(6,24)==F(1,4)
says('variant-answer','{} cups stay. six out of',X[1]); says('variant-answer','{} cups stay. add six',X[3]); says('variant-answer','{} plus {} is {}. {} out of twenty-four',X[3],6,X[4],X[4])
# off-scale figure: a flat mix colour, no juice level drawn before the pause
print('OK')
