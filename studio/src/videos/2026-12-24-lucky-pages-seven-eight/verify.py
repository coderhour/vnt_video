"""Brute-force checks for this video; every spoken number is derived here and looked up in narration.json."""
import json,os,re
from itertools import combinations
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='_ _ twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+('-'+O[n%10] if n%10 else '')
    if n<1000: return O[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
    return w(n//1000)+' thousand'+(' '+w(n%1000) if n%1000 else '')
S={s['id']:' '.join(s['lines']).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))['scenes']}
def said(scene,phrase):
    """{n} in the phrase is already spelled out by the caller."""
    assert phrase.lower() in S[scene],(scene,phrase)
def bank(qid,correct):
    f,i=qid.split(':'); found=[]
    def walk(x):
        if isinstance(x,dict):
            if x.get('id')==i and 'prompt' in x: found.append(x)
            for v in x.values(): walk(v)
        elif isinstance(x,list):
            for v in x: walk(v)
    p=f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'
    assert os.path.exists(p)
    walk(json.load(open(p))); q,=found
    c=[int(re.sub(r'\D','',x)) for x in q['choices']]
    assert c==CHOICES and c[q['correct_index']]==correct,(c,correct)
def before(ans,reveal):
    """the answer is not spoken before its reveal scene"""
    for k,v in S.items():
        if k==reveal: break
        assert not re.search(r'\b'+w(ans)+r'\b(?! hundred)',v),(k,ans)
CHOICES=[96,100,108,116,120]
lucky=lambda n,d:bool(set(str(n))&set(d))
A=sum(lucky(n,'78') for n in range(1,301)); assert A==108
bank('amc_practice_amc8_counting_template:c1-175',A); before(A,'sol1-three')
assert lucky(17,'78') and lucky(280,'78') and not lucky(123,'78') and lucky(78,'78')
E=[f'{n:02d}' for n in range(100)]
row=[e for e in E if e[0] in '78']; col=[e for e in E if e[1] in '78']; both=[e for e in E if e in row and e in col]
assert len(row)==len(col)==20 and both==['77','78','87','88']
said('sol1-grid',', '.join(w(int(b)) for b in both[:3])+' and '+w(int(both[3])))
h=len(set(row)|set(col)); assert h==20+20-len(both); said('sol1-grid',w(h)+' lucky endings')
assert 3*h==A and not lucky(300,'78') and not lucky(0,'78'); said('sol1-three','three times '+w(h)); said('sol1-three',w(A)+' lucky pages')
U=[n for n in range(300) if not lucky(n,'78')]; assert len(U)==3*8*8==192 and 0 in U
assert sum(not lucky(n,'78') for n in range(1,301))==192
said('sol2-dodge','three times eight times eight is '+w(len(U))); said('sol2-ends',f'three hundred minus {w(192)} is {w(A)}')
# traps
t={'e':3*(len(row)+len(col)),'d':3*(len(row)+len(col))-len(both),'a':3*(len(row)+len(col)-2*len(both)),'b':300-200}
for k,v in t.items(): assert v==CHOICES['abcde'.index(k)]; said('traps',f'choice {k}, {w(v)},')
said('traps',w(192))
dbl=[n for n in range(1,301) if lucky(n,'7') and lucky(n,'8') or str(n)[-2:] in ('77','88')]
assert len(dbl)==12 and 120-2*len(dbl)==96 and 120-sum(n<=100 for n in dbl)==116  # D: fixed for the first hundred pages only; A: all double pages gone
# variant
V=sum(lucky(n,'567') for n in range(1,201)); assert V==102 and V not in CHOICES
assert 2*7*7==98==sum(not lucky(n,'567') for n in range(200))==sum(not lucky(n,'567') for n in range(1,201))
said('variant-answer','two times seven times seven is '+w(98)); said('variant-answer',w(V)+' lucky pages'); before(V,'variant-answer')
# every page the scenes highlight: the grid rule (rows 7, 8 and columns 7, 8) is the list of lucky pages in each hundred
grid=[10*r+c for r in range(10) for c in range(10) if r in (7,8) or c in (7,8)]
assert [100*k+g for k in range(3) for g in grid]==[n for n in range(300) if lucky(n,'78')]
assert min(n for n in range(1,301) if lucky(n,'78'))==7 and lucky(79,'78')  # recap book, thumb
print('OK',A,V)
