"""Checks the answer, the variant and every number the narration says (narration is searched for the derived lists)."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
Q=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
q=next(x for x in (Q['questions'] if isinstance(Q,dict) else Q) if x.get('id')=='c1-718')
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

sw=lambda n:n//100*100+n%10*10+n//10%10
R3=range(100,1000)
assert all(n-sw(n)==9*(n//10%10-n%10) for n in R3) and sw(385)==358 and 385-358==27
hit=[n for n in R3 if n-sw(n)==45]
assert len(hit)==C[q['correct_index']]==45 and C==[36,40,45,50,54]
said('question',2,385,358,27); said('question',3,45); said('question',4,*C)
assert 80-8==72==8*9 and 50-5==45==5*9 and 8-5==3
said('sol1-swap',2,8,80,8,72,8); said('sol1-swap',3,5,5,50,45,5); said('sol1-swap',4,8,5,3,27,300)
ends=sorted({n%100 for n in hit}); assert len(ends)==5 and all([n%100 for n in hit if n//100==h]==ends for h in range(1,10))
said('sol1-count',2,*[e%10 for e in ends],*ends); said('sol1-count',5,5,9,5); said('sol1-count',6,45)
one=[n for n in hit if n<200]; assert sw(150)==105 and all(b-a==11 for a,b in zip(one,one[1:]))
said('sol2',1,150,105,45); said('sol2',3,*one[1:])
# traps
E=lambda g:[t*10+o for t in range(10) for o in range(10) if t-o==g]
assert len(E(6))==4 and 4*9==36 and 6*9==54; said('traps',1,36,6,4); said('traps',2,6,6,54)
assert len(E(4))==6 and 6*9==54 and 4*9==36; said('traps',3,54,4,6,36)
assert (9-1)*5==40 and 10*5==50; said('traps',4,40,9,1,1,9,9); said('traps',5,50,0)
# variant
v=[n for n in R3 if sw(n)-n==63]; e=sorted({n%100 for n in v})
assert len(v)==27==len(e)*9 and e==[7,18,29] and sw(107)==170 and 63==7*9
said('variant-answer',2,*[x//10 for x in e],*[x%10 for x in e],3); said('variant-answer',3,107,170,63); said('variant-answer',5,27)
assert all(10*d-d==9*d for d in range(10))
assert [n%10 for n in one]==[0,1,2,3,4] and len({n//10%10-n%10 for n in one})==1; said('sol2',4,5,4); said('sol2',5,5); said('sol2',6,9,5,45)
said('sol1-count',1,45,5,5); said('variant-answer',1,63,7,7); said('variant-answer',4,3,9)

print('OK')
