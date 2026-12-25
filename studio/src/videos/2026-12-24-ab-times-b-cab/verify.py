"""Checks the answer, the variant and every number the narration says (narration is searched for the derived lists)."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
Q=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
q=next(x for x in (Q['questions'] if isinstance(Q,dict) else Q) if x.get('id')=='c1-755')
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

def ok(ab,k,letters=True):
    p=ab*k; return 100<=p<1000 and p%100==ab and len({p//100,ab//10,ab%10})==3
hit=[ab for ab in range(10,100) if ok(ab,ab%10)]
assert hit==[25,75] and sum(ab*5 for ab in hit)==C[q['correct_index']]==500 and C==[125,375,450,500,625]
said('question',5,*C)
good=[b for b in range(10) if b*b%10==b]; bad=[b for b in range(10) if b not in good]
assert good==[0,1,5,6]; said('sol1-ones',2,0,1,5,5,25,6,6,36); said('sol1-ones',3,*bad,*[b*b%10 for b in bad])
assert all(ab*0==0 and ab*1==ab for ab in range(10,100)); said('sol1-ones',5,5,6)
m=[25*c for c in range(1,10)]; assert m[:4]==[25,50,75,100] and [x for x in m if x<100 and x%10==5]==hit
said('sol1-take',4,*m[:4],5,50)
assert all(20*c%10==0 for c in range(1,10)); said('sol1-six',2,20,0,6)
said('sol1-add',1,25,5,125); said('sol1-add',2,75,5,375); said('sol1-add',4,500)
p5=[(10*a+5)*5 for a in range(1,10)]; assert [p%100 for p in p5]==[75,25]*4+[75]; said('sol2',2,5,15,75,25,125)
said('sol2',3,10,50,75,25); p6=[(10*a+6)*6 for a in range(1,10)]
assert all(p%100!=10*a+6 for a,p in enumerate(p6,1)) and p6[:2]==[96,156]; said('sol2',5,6,16,96,26,156,9)
# traps
assert 25*25==625 and 450-125==325==5*65 and 65 not in hit and 450-375==75
said('traps',3,625,25,25); assert 125+325==450; said('traps',4,450,325,375); said('traps',1,125); said('traps',2,375); said('traps',5,325,5,65,25,65)
# variant
v=[ab for ab in range(10,100) if ok(ab,6)]
assert v==[20,40,60,80]; said('variant-answer',2,20,*v,100); said('variant-answer',3,6,*[6*x for x in v]); said('variant-answer',6,4)
assert all(5*ab-ab==4*ab and 6*ab-ab==5*ab for ab in range(10,100)) and 100//4==25 and 100//5==20

print('OK')
