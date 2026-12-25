"""Checks the answer, the variant and every number the narration says (narration is searched for the derived lists)."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
Q=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json'))
q=next(x for x in (Q['questions'] if isinstance(Q,dict) else Q) if x.get('id')=='c2-840')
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

rev=lambda n:n%10*10+n//10
assert all(n-rev(n)==9*(n//10-n%10) for n in range(10,100))
pairs=[n for n in range(10,100) if n-rev(n)==54]
sol=[n for n in pairs if n+1==4*(rev(n)+1)]
assert len(sol)==1 and sol[0]==C[q['correct_index']]==71 and C==[60,71,72,82,93]
said('question',3,54,4); said('question',4,*C)
assert 52-rev(52)==27==3*9 and 50-5==45==5*9 and 20-2==18==2*9
said('sol1-swap',1,52,25); said('sol1-swap',2,5,50,5,45,5); said('sol1-swap',3,2,2,20,18,2); said('sol1-swap',4,5,2,3,3)
assert 54==6*9 and [n%10 for n in pairs]==[0,1,2,3] and 4+6==10
said('sol1-list',1,54,6,6); said('sol1-list',2,*[n%10 for n in pairs],*pairs)
for line,n in ((2,60),(3,82),(4,93)):
    g=rev(n); assert 4*(g+1)!=n+1; said('sol1-check',line,n,g,n+1,g+1,4,g+1,4*(g+1))
said('sol1-check',5,72,18,4,18,72); assert (sol[0]+1,rev(sol[0])+1)==(72,18)
said('sol1-check',7,71)
# solution 2: gap = 3 bars
assert 54//(4-1)==18; said('sol2',3,3,54,18); said('sol2',4,18,17,54,71); said('sol2',5,71,17)
# traps: 72 = next year; the rest satisfy clues 1-2 only
assert C[2]==sol[0]+1 and sorted(set(C)-{71,72})==[n for n in pairs if n!=71]; said('traps',2,60,82,93)
# variant
v=[n for n in range(10,100) if n-rev(n)==36 and n-1==2*(rev(n)-1)]
assert v==[73] and rev(73)==37; said('variant',2,36); said('variant-answer',4,73); said('variant-answer',5,73,37)
assert all(10*d-d==9*d for d in range(10))
said('variant-answer',1,36); said('variant-answer',2,36,37); said('variant-answer',3,36); assert 73-37==36 and 72==2*36
assert all(n-rev(n)==54 and n+1!=4*(rev(n)+1) for n in (60,82,93)) and 72-rev(72)!=54

print('OK')
