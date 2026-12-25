"""Checks for amc_practice_amc8_mock_test_template:c2-735: write both rows, every spoken position, count and trap, the variant."""
import json,os,sys
from itertools import product
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(HERE+'/narration.json'))
SC={s['id']:[N['captions'].get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def has(scene,*parts):
    """each computed string is really spoken in that scene (captions with digits)"""
    for p in parts: assert any(p in l for l in SC[scene]), f'not in {scene}: {p}'
C=[24,25,27,28,33]; I=2
def rows(a,b,n): return [(a[i%len(a)],b[i%len(b)]) for i in range(n)]
R=rows('ABC','ABCD',100); M=[i+1 for i,(x,y) in enumerate(R) if x==y]
assert len(M)==C[I]==27
over=lambda ps:[f'{R[p-1][0]} over {R[p-1][1]}' for p in ps]
assert over([1,4])==['A over A','A over D']
def spoken(scene,line,ps):   # the "X over Y" pairs heard in that line, in order
    import re; assert re.findall(r'[A-D] over [A-D]',SC[scene][line])==over(ps),(scene,line)
spoken('sol1-block',2,[1,2,3]); spoken('sol1-block',3,range(4,9)); spoken('sol1-block',4,range(9,13)); spoken('traps',2,[100])
assert next(k for k in range(1,100) if k%3==0==k%4)==12
assert all([p for p in M if 12*b<p<=12*b+12]==[12*b+1,12*b+2,12*b+3] for b in range(8)) and 8*12==96 and 9*12>100
assert [p in M for p in range(97,101)]==[True,True,True,False] and sum(p<=96 for p in M)==24
has('sol1-count','8 times 12 is 96','give 24 matches','97, 98, 99 and 100','match, match, match, no match'); has('sol1-answer','27 matches!')
# letter by letter
top=[i+1 for i,(x,_) in enumerate(R) if x=='A']; bot=[i+1 for i,(_,y) in enumerate(R) if y=='A']
assert top==[p for p in range(1,101) if p%3==1] and bot==[p for p in range(1,101) if p%4==1] and top[:3]==[1,4,7] and bot[:3]==[1,5,9]
A=[p for p in M if R[p-1][0]=='A']; assert A==[1+12*k for k in range(9)] and A[:3]==[1,13,25] and A[-1]==97
for L,k in (('B',1),('C',2)): assert [p for p in M if R[p-1][0]==L]==[p+k for p in A]
assert A[-1]+2==99<=100; has('sol2','99 still fits'); assert all(x!='D' for x,_ in R); has('sol2','up to 97','9 positions','27 again')
# traps
assert C[0]==8*3 and C[1]==8*3+1 and C[3]==8*3+4 and C[4]==100//3 and not {4,5,6}&set(M)
has('traps','A, 24','B, 25','D, 28','E, 33','positions 4 to 6')
# variant
V=rows('AB','ABC',45); m=[i+1 for i,(x,y) in enumerate(V) if x==y]
assert len(m)==16 and [p for p in m if p<=6]==[1,2] and 7*6==42 and sum(p<=42 for p in m)==14 and [p in m for p in (43,44,45)]==[True,True,False]
has('variant-answer','42 positions, with 14 matches','match, match, no match','16 matches!')
print('all checks pass')
