"""Checks the answer, the variant and every number the narration says (narration is searched for the derived lists)."""
import json,os,re
D=os.path.dirname(os.path.abspath(__file__))
Q=json.load(open('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json'))
q=next(x for x in (Q['questions'] if isinstance(Q,dict) else Q) if x.get('id')=='c1-757')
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

def solve(word):
    r=[]
    for n in range(100,1000):
        m={}; ok=len(str(2*n))==4
        for l,d in zip('TOY'+word,str(n)+str(2*n)): ok=ok and m.setdefault(l,d)==d
        if ok and len(set(m.values()))==len(m): r.append((n,2*n))
    return r
s=solve('MOST'); assert s==[(623,1246),(628,1256),(879,1758)] and max(x[1] for x in s)==C[q['correct_index']]==1758
assert C==[1246,1256,1758,1798,1958]; said('question',5,*C[:3]); said('question',6,*C[3:])
assert [t for t in range(5,10) if t%2==0]==[6,8]; said('sol1-start',3,500,6,8)
said('sol1-o',1,8,8,16,17,6,7)
def h(t,o,c): return (2*t+(2*o+c>=10))%10     # hundreds digit of the sum
assert all(h(8,6,c)==7 and h(8,7,c)==7 for c in (0,1)) and 6+6==12 and 7+7==14
said('sol1-o',2,6,12,7); said('sol1-o',3,7,14,7)
assert [y for y in range(10) if 2*y%10==8]==[4,9] and 874*2==1748 and 879*2==1758; said('sol1-y',1,8,4,9); said('sol1-y',2,4,7,7,14,4); said('sol1-y',3,9,18,1,7,7,1,15,5)
said('sol1-y',4,6,700,1400); said('sol1-y',6,1758)
for l,c in ((2,1958),(3,1798),(4,1758)): said('sol2',l,c,c//2)
assert (1958//2,1798//2,1758//2)==(979,899,879); said('traps',3,1256,628); said('traps',4,1246,623); assert min(x[1] for x in s)==1246
# variant
v=solve('MOSO'); assert v==[(742,1484)]
opts=[(o,t,[y for y in range(10) if 2*y%10==o]) for o in range(0,10,2) if 2*o+1<10 for t in range(5,10) if 2*t==10+o]
assert opts==[(0,5,[0,5]),(2,6,[1,6]),(4,7,[2,7])]
for l,(o,t,y) in enumerate(opts,4): said('variant-answer',l,o,t,*y); assert 2*t==10+o
said('variant-answer',6,4,7,2,7,7,2,8); said('variant-answer',7,742); said('variant-answer',8,1484)
assert len(set('1758'+'879'))==5; said('sol2',5,5); said('variant-answer',4,0,10,5,0,5)

print('OK')
