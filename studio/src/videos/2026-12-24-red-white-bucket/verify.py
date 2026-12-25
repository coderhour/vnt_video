"""Checks the answer, the variant and every number the narration says (numbers are computed, then looked up in the script)."""
import json,os
from fractions import Fraction as F
B,Q='amc_practice_amc8_mock_test_template','c2-884'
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
def end(V,r,w_,p): t=r+w_; return (F(r*V,t)-F(r*p,t)+p, F(w_*V,t)-F(w_*p,t))
def solve(r,w_,p): return [V for V in range(p,2001) if len(set(end(V,r,w_,p)))==1]   # difference is linear in V: one solution
assert solve(3,5,8)==[40]==[key]
part=F(8,5-3); left=8*part
says('sol1-parts','ahead of red by {} parts',5-3); says('sol1-total','two parts are {} liters, so one part is {} liters',8,part)
says('sol1-total','eight times {} is {}',part,left); says('sol1-total','{} plus {} is',left,8); assert left+8==40
says('sol1-check','{} red and {} white. the pour takes {} red and {} white',15,25,3,5); assert (F(3*40,8),F(5*40,8))==(15,25)
says('sol1-check','{} red and {} white. add eight red, and it\'s {} and {}',15-3,25-5,*end(40,3,5,8))
assert F(5,8)-F(1,2)==F(1,8) and 5/F(1,8)==40; says('sol2','eight times {} is {}',5,40)
# traps
one=lambda f:[V for V in range(1,2001) if f(F(V))]
assert C[2]==left and one(lambda V:3*V/8+8==5*V/8)==[C[2]]          # forgot the pour
assert one(lambda V:3*V/8-5+8==5*V/8-3)==[C[1]]                      # took 5 red, 3 white
assert C[4]==40+8
assert (F(3*16,8),F(5*16,8))==(6,10) and end(16,3,5,8)==(11,5) and C[0]==16
says('traps','{} red and {} white. pour and refill, and it\'s {} red and {} white',6,10,*end(16,3,5,8))
# variant
assert F(5,3-2)==5; says('variant-answer','five parts make {} liters',(2+3)*F(5,3-2))
assert solve(2,3,5)==[30] and end(30,2,3,5)==(15,15) and 5*5==25
says('variant-answer','{} at the start, minus {} in the pour, is {}',F(3*30,5),F(3*5,5),end(30,2,3,5)[1])
print('OK')
