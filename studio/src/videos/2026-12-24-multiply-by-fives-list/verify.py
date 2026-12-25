"""Checks for amc_practice_amc8_number_theory_template:c1-008: the real product, every spoken count and trap, the variant."""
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
from math import prod,factorial
C=[4,10,18,20,24]; I=2
def zeros(n): s=str(n); return len(s)-len(s.rstrip('0'))
def v(n,p):
    k=0
    while n%p==0: n//=p; k+=1
    return k
L=list(range(5,101,5)); P=prod(L); assert zeros(P)==C[I]==18
v2=sum(v(x,2) for x in L); v5=sum(v(x,5) for x in L); assert (v2,v5)==(18,24) and min(v2,v5)==18 and v5-v2==6
# fives
assert len(L)==20 and [x for x in L if v(x,5)>1]==[25,50,75,100] and max(v(x,5) for x in L)==2
has('sol1-fives','we multiply 20 numbers','25, 50, 75 and 100 each',f'makes {v5} fives')
# twos, layer by layer
lay=[[x for x in L if v(x,2)>=k] for k in range(1,6)]
assert [len(a) for a in lay]==[10,5,2,1,0] and lay[0]==list(range(10,101,10)) and lay[1]==[x for x in L if x%20==0] and lay[2]==[40,80] and lay[3]==[80] and 80==16*5 and 32*5==160>100
has('sol1-twos','10 numbers, so 10 twos','There are 5 of them','40 and 80','80 is 16 times 5','multiple of 160'); has('sol1-answer','10 plus 5 plus 2 plus',f'{v2} zeros!')
# solution 2
assert P==5**20*factorial(20)
W=[('one','two','three','four')[v(k,2)-1] for k in range(2,21,2)]
assert sum(v(k,2) for k in range(2,11,2))==8 and sum(v(k,2) for k in range(12,21,2))==10
raw=' '.join(next(s for s in N['scenes'] if s['id']=='sol2')['lines']).lower()
for k,w in zip('two four six eight ten twelve fourteen sixteen eighteen twenty'.split(),W): assert f'{k} brings {w}' in raw,(k,w)
# traps
assert sum(x%10==0 for x in L)==C[1] and len(L)==C[3] and v5==C[4] and zeros(factorial(20))==C[0] and 20*25==500
assert sum(v(k,5) for k in range(1,21))==4; has('traps','has just 4 fives','E, 24','D, 20','B, 10','A, 4','ends in just 4 zeros')
# variant
M=list(range(5,71,5)); assert len(M)==14 and zeros(prod(M))==11 and [sum(v(x,2)>=k for x in M) for k in range(1,5)]==[7,3,1,0]
assert [x for x in M if v(x,2)>=2]==[20,40,60] and [x for x in M if v(x,2)>=3]==[40] and sum(v(x,5) for x in M)==16
has('variant-answer','14 times 5','20, 40 and 60','11 zeros!')
print('all checks pass')
