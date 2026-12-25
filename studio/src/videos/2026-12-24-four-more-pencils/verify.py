"""Checks for amc_practice_amc8_number_theory_template:c1-333: brute force, every number and trap the narration states, and the variant."""
import json,os,sys
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
C=[108, 112, 120, 132, 144]   # bank choices
I=0   # bank correct_index
N=json.load(open(HERE+'/narration.json'))
LINES=[N.get('captions',{}).get(l) or tts.caption(l,True) for s in N['scenes'] for l in s['lines']]
def has(*parts):
    """each computed string is really spoken (captions with digits)"""
    for p in parts:
        p=p.replace(' + ',' plus ').replace(' × ',' times ')
        assert any(p in l for l in LINES), 'not in narration: '+p

from math import gcd
def kits(a,b): return max(k for k in range(1,min(a,b)+1) if a%k==0 and b%k==0)
S=[p for p in range(100,151) if kits(84,p)==12 and kits(84,p+4)==28]; assert S==[C[I]]==[108]
L=lambda v:", ".join(map(str,v[:-1]))+(", and " if len(v)>2 else " and ")+str(v[-1])
m=[p for p in range(100,151) if p%12==0]; has(L(m), f"{m[0]-12}, too small", f"{m[-1]+12}, too big"); assert m[0]-12<100 and m[-1]+12>150
p4=[p+4 for p in m]; has("add 4 to each number: "+L(p4)); assert [q for q in p4 if q%28==0]==[112]==[28*4]; assert 112+28==140 and 140 not in p4
assert 84==12*7==28*3 and 108==12*9 and gcd(7,9)==1 and gcd(3,4)==1
n=[q for q in range(104,155) if q%28==0]; has(L(n), "between 104 and 154", L([q-4 for q in n])); assert [q-4 for q in n if (q-4)%12==0]==[108]
# traps
assert C[1]==108+4 and C[4]==max(m) and all(kits(84,c)==12 for c in m)
for c in (120,132,144): assert c in C and (c+4)%28; has(str(c+4))
V=[p for p in range(150,201) if kits(90,p)==18 and kits(90,p+3)==15]; assert V==[162]
w=[p for p in range(150,201) if p%18==0]; has(L(w), "Add 3: "+L([p+3 for p in w])); assert [p+3 for p in w if (p+3)%15==0]==[165]==[15*11]

print('all checks pass')
