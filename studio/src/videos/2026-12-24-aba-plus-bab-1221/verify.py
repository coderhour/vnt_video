"""Checks the answer, the variant and every number the narration says (narration is searched for the derived lists)."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
Q=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
q=next(x for x in (Q['questions'] if isinstance(Q,dict) else Q) if x.get('id')=='c1-752')
C=[int(re.sub(r'\D','',c)) for c in q['choices']]
S={s['id']:s['lines'] for s in json.load(open(D+'/narration.json'))['scenes']}
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def W(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+('-'+O[n%10] if n%10 else '')
    if n<1000: return O[n//100]+' hundred'+(' '+W(n%100) if n%100 else '')
    return O[n//1000]+' thousand'+(' '+W(n%1000) if n%1000 else '')
def said(scene,line,*ns):
    """the numbers ns are spoken in this order in the 1-based line"""
    t=S[scene][line-1].lower(); p=0
    for n in ns:
        m=re.search(r'(?<![\w-])'+W(n)+r'(?![\w-]| hundred| thousand)',t[p:]); assert m,(scene,line,W(n),t); p+=m.end()

def vals(t): return [a for a in range(1,10) for b in range(1,10) if a!=b and 101*a+10*b+101*b+10*a==t]
A=vals(1221); assert len(A)==C[q['correct_index']]==8 and A==list(range(2,10)) and C==[6,7,8,9,10]
said('question',2,1221); said('question',4,*C)
assert [s for s in range(0,19) if s%10==1]==[1,11]; said('sol1-columns',2,1,18,1,11)
assert 11+1==12 and 1221==12*100+20+1; said('sol1-columns',5,11,1,12,2,1); said('sol1-columns',6,12,1221)
said('sol1-list',1,11,1,10)
said('sol1-list',2,*[x for a in A[:4] for x in (a,11-a)]); said('sol1-list',3,*[x for a in A[4:] for x in (a,11-a)]); said('sol1-list',6,8)
assert all(a!=11-a for a in A) and 111*11==1221; said('sol2',1,101,10); said('sol2',3,111,111); said('sol2',5,111,11,11); said('sol2',6,2,9,8)
# traps
assert len(range(1,10))==9 and len(range(0,10))==10 and 9-2==7 and len(A[1:-1])==6 and 292+929==1221
for i,n in enumerate((9,10,7,6),1): said('traps',i,n)
said('traps',5,292,929,1221)
# variant
v=vals(1554); assert 111*14==1554 and v==[5,6,8,9] and [a for a in range(1,10) if 1<=14-a<=9]==[5,6,7,8,9]
said('variant',1,1554); said('variant-answer',1,1554,111,14,14); said('variant-answer',2,9,5,5,6,7,8,9); said('variant-answer',4,*v); said('variant-answer',5,4)
assert all(101*a+10*b+101*b+10*a==111*(a+b) for a in range(10) for b in range(10)); said('sol2',2,101,10); said('sol2',4,111,1221)
assert 14-7==7; said('variant-answer',3,7,7,7)

print('OK')
