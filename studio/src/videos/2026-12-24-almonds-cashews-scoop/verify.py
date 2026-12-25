"""Checks the answer, the variant and every number the narration says (numbers are computed, then looked up in the script)."""
import json,os
from fractions import Fraction as F
B,Q='amc_practice_amc8_mixed_template','c1-138'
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
def end(T,a,c,s): t=a+c; return (F(a*T,t)-F(a*s,t), F(c*T,t)-F(c*s,t)+s)
solve=lambda T,a,c:[s for s in range(T+1) if len(set(end(T,a,c,s)))==1]     # difference is linear in s: one solution
assert solve(800,5,3)==[160]==[key] and end(800,5,3,160)==(400,400)
A,K=F(5*800,8),F(3*800,8)
says('sol1-lost','{} over {} is {} grams',800,8,800//8); says('sol1-lost','{} grams of almonds and {} grams of cashews',A,K); says('sol1-lost','{} down to {}: the scoop took {}',A,400,A-400)
says('sol1-scoop','one part is {} grams',(A-400)/5); says('sol1-scoop','eight times {} is',(A-400)/5); assert (A-400)/5*8==160
says('sol1-check','{} grams of almonds and {} grams of cashews',160*F(5,8),160*F(3,8)); says('sol1-check','{} minus {}, plus {}, is {}',K,60,160,K-60+160)
says('sol2','makes {} parts',5+3+2); says('sol2','{} over {} is {} grams per part. two parts are {}',800,10,800//10,160); assert 80<100
says('sol2','ahead by {} parts',5-3); assert F(800-160,5+3)==80 and 2*80==160 and end(800,5,3,160)[0]==5*80   # parts of what is left after the scoop
# traps
assert C[0]==A-400==100 and C[3]==100/F(1,2) and C[4]==(A-K)/F(5,8)==320 and A-K==200 and C[1]==120
says('traps','whole gap, {} grams',A-K); says('traps','takes only {} grams of almonds, so {} are left',120*F(5,8),end(800,5,3,120)[0]); assert end(800,5,3,120)[0]>400
# variant
assert solve(900,2,1)==[225]; P=F(2*900,3); lost=P-450
says('variant-answer','two thirds of nine hundred is {}',P); says('variant-answer','half of nine hundred, {}. so the scoop took {}',450,lost)
says('variant-answer','one part is {}. the whole scoop is three parts. three times {} is',lost/2,lost/2); assert lost/2*3==225
print('OK')
