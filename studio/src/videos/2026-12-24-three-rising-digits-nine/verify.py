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
CHOICES=[7,9,10,12,13]
N=[n for n in range(100,1000) if str(n)[0]<str(n)[1]<str(n)[2]]; W=[n for n in N if n%9==0]; A=len(W); assert A==10
bank('amc_practice_amc8_mock_test_template:c2-130',A)
C=list(combinations(range(1,10),3)); assert len(C)==len(N) and 258 in N and 148 in N
sm=lambda n:sum(map(int,str(n))); assert min(map(sum,C))==6 and max(map(sum,C))==24 and [k for k in range(6,25) if k%9==0]==[9,18]
by=lambda s:{b:[c[:2] for c in C if c[2]==b and sum(c)==s] for b in range(9,2,-1) if any(c[2]==b and sum(c)==s for c in C)}
nine,eig=by(9),by(18)
assert nine=={6:[(1,2)],5:[(1,3)],4:[(2,3)]}
for b,x in nine.items(): said('list9',f'biggest digit {w(b)}: '+', '.join(map(w,x[0]+(b,))))
assert min(sum(c) for c in C if c[2]>=7)==10 and max(sum(c) for c in C if c[2]==3)==6
assert {b:len(x) for b,x in eig.items()}=={9:4,8:2,7:1} and max(sum(c) for c in C if c[2]==6)==15
said('list18','. '.join(f'{w(a)}, {w(b)}' for a,b in eig[9])); said('list18','. '.join(f'{w(a)}, {w(b)}' for a,b in eig[8])); said('list18',f'only {w(eig[7][0][0])}, {w(eig[7][0][1])}')
assert 3+7==A; said('list18',w(A)+' numbers')
for k in ('intro','question','asked','sets'): assert 'ten' not in re.findall('[a-z]+',S[k])
assert [(a,10-a) for a in range(1,6) if 10-a<=9 and len({a,10-a,8})<3]==[(2,8),(5,5)]  # pairs that repeat a digit under 8
# staircase
up=[(a,b,c) for a in range(4) for b in range(a,4) for c in range(b,4) if a+b+c==3]
assert sorted(100*(1+a)+10*(2+b)+3+c for a,b,c in up)==[126,135,234]
dn=[(a,b,c) for a in range(6,-1,-1) for b in range(a+1) for c in range(b+1) if a+b+c==6]
assert sorted(100*(7-a)+10*(8-b)+9-c for a,b,c in dn)==[n for n in W if sm(n)==18] and len(dn)==7 and (4,1,1) in dn and 789-411==378
txt=S['top'].split('splits of six:')[1].split('seven ways')[0].replace('alone','')
assert sorted(tuple(O.index(x) for x in re.findall('[a-z]+',p)) for p in txt.split('.') if p.strip())==sorted(tuple(x for x in d if x) for d in dn)
# traps
assert len([n for n in W if sm(n)==18])==7; said('traps','choice a, seven'); assert A-1==9 and 378 in W; said('traps','choice b, nine')
pair=[n for n in range(100,1000) if n%9==0 and sm(n)==18 and str(n)==''.join(sorted(str(n))) and len(set(str(n)))==2]
assert pair==[288,477,558] and A+3==13; said('traps','choice e, thirteen'); said('traps','two eight eight, four seven seven and five five eight')
assert 12-A==2; said('traps','choice d, twelve, needs two more')
# variant
X=[c for c in C if sum(c)%8==0]; V=len(X); assert V==11 and V not in CHOICES and sorted({sum(c) for c in X})==[8,16,24]
assert by(8)=={5:[(1,2)],4:[(1,3)]} and by(24)=={9:[(7,8)]}
s=by(16); assert set(s)=={9,8,7} and sum(map(len,s.values()))==8
for b,x in s.items(): said('variant-answer',f'with {"an" if b==8 else "a"} {w(b)} on top: '+', '.join(f'{w(p)} {w(q)}' if b!=7 else f'{w(p)} {w(q)}' for p,q in x))
said('variant-answer','two plus one plus eight'); said('variant-answer',w(V)+' numbers'); assert w(V) not in S['variant']+S['try2']
print('OK',A,V)
