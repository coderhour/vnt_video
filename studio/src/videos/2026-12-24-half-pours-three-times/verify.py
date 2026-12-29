"""Checks the answer, the variant and every number the narration says (numbers are computed, then looked up in the script)."""
import json,os
from fractions import Fraction as F
B,Q='amc_practice_amc8_mixed_template','c1-156'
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
def pours(a,b):               # (juice, water) in A and B after each half pour A>B, B>A, A>B
    A,Bb=[F(a),F(0)],[F(0),F(b)]; log=[(tuple(A),tuple(Bb))]
    for k in range(3):
        x,y=(A,Bb) if k%2==0 else (Bb,A)
        for i in (0,1): h=x[i]/2; x[i]-=h; y[i]+=h
        log.append((tuple(A),tuple(Bb)))
    return log
L=pours(8,8); assert L==[((8,0),(0,8)),((4,0),(4,8)),((6,4),(2,4)),((3,2),(5,6))]
share=lambda g:g[0]/sum(g)
assert share(L[3][1])==key==F(5,11)==share(pours(1,1)[3][1])
says('sol1-pours','a has {} juice, and b has {} juice and {} water',L[1][0][0],*L[1][1]); says('sol1-pours','glass b keeps {} juice and {} water',*L[2][1])
says('sol1-pours','{} juice and {} water go into glass a',*[a-b for a,b in zip(L[1][1],L[2][1])]); says('sol1-pours','now it has {} juice and {} water',*L[2][0])
says('sol1-pours','half of glass a is {} juice and {} water',*[x/2 for x in L[2][0]])
says('sol1-total','two plus three, {} parts of juice, and four plus two, {} parts',*L[3][1]); says('sol1-total','is {} parts in all',sum(L[3][1]))
says('sol2','glass a has {} parts, all juice. glass b has {} parts, {} of them juice',sum(L[1][0]),sum(L[1][1]),L[1][1][0])
says('sol2','{} parts, {} of them juice. so glass a has {} parts, {} of them juice',sum(L[2][1]),L[2][1][0],sum(L[2][0]),L[2][0][0])
says('sol2','keeps {} parts, {} of them juice',sum(L[3][0]),L[3][0][0]); says('sol2','minus {} is {} parts, and eight minus {} is {} parts',sum(L[3][0]),16-sum(L[3][0]),L[3][0][0],8-L[3][0][0])
# traps
assert C[4]==1-key and C[0]==(L[2][0][0]/2)/8 and L[2][1][0]==2 and sum(L[2][1])+sum(L[2][0])/2>8 and C[1]==L[3][1][0]/sum(L[1][1]) and C[3]==F(1,2)!=key
says('traps','five twelfths is what you\'d get if you used {} parts',sum(L[1][1]))
# variant
X=pours(8,4); assert X==[((8,0),(0,4)),((4,0),(4,4)),((6,2),(2,2)),((3,1),(5,3))] and share(X[3][1])==F(5,8)
says('variant-answer','{} juice and {} water go back. glass b keeps {} juice and {} water. glass a had {} juice. now it has {} juice and {} water',*[a-b for a,b in zip(X[1][1],X[2][1])],*X[2][1],X[1][0][0],*X[2][0])
says('variant-answer','{} juice and one water move',X[2][0][0]/2); assert X[2][0][1]/2==1; says('variant-answer','glass b has {} juice and {} water. that',*X[3][1])
# figures: stirred orders on screen halve evenly; the start figure (8 of 12 levels, variant 8 and 4) can't be measured for the answer
half=lambda o:(o[len(o)//2:].count('J'),o[len(o)//2:].count('W'))
X=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'Composition.tsx')).read()
for o,h in (('WJWWJWWJWWJW',(2,4)),('JWJWJJWJWJ',(3,2)),('WJJWWJJW',(2,2)),('JWJJJJWJ',(3,1))): assert o in X and half(o)==h==half(o[len(o)//2:]+o[:len(o)//2]),o
assert "'WJWWJWJWJWJ'" in X and ('WJWWJWJWJWJ'.count('J'),'WJWWJWJWJWJ'.count('W'))==L[3][1]
for r in (F(8,12),F(1,3),F(1)): assert min(C,key=lambda c:abs(c-r))!=key,r
print('OK')
