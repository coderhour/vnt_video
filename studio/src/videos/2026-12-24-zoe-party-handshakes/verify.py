"""Checks for amc_practice_amc8_mock_test_template:c2-311: brute force, every number and trap the narration states, and the variant."""
import json,os,sys
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
C=[4, 5, 6, 9, 10]   # bank choices
I=1   # bank correct_index
N=json.load(open(HERE+'/narration.json'))
LINES=[N.get('captions',{}).get(l) or tts.caption(l,True) for s in N['scenes'] for l in s['lines']]
def has(*parts):
    """each computed string is really spoken (captions with digits)"""
    for p in parts:
        p=p.replace(' + ',' plus ').replace(' × ',' times ')
        assert any(p in l for l in LINES), 'not in narration: '+p

from itertools import combinations
def shakes(n): return sum(1 for _ in combinations(range(n),2))
def solve(t): return [(n,t-shakes(n)) for n in range(1,t+2) if 0<t-shakes(n)<n]   # n others; "some, but not all"
assert solve(50)==[(10,5)] and C[I]==5
arr=[0,0]
for g in range(2,12): arr.append(arr[-1]+g-1)      # arriving one at a time
assert arr==[shakes(n) for n in range(12)] and arr[2:5]==[1,3,6]
has("up to 11 guests: "+", ".join(map(str,arr[5:12])))
assert arr[11]>50 and 50-arr[9]==14>9
has(f"9 guests make {arr[9]}, so Zoe would need {50-arr[9]}", f"they make {arr[10]} handshakes")
assert all(50-shakes(n)>n for n in range(1,10))    # fewer others: always too many for Zoe
assert all(50-shakes(n)>50-shakes(n+1) for n in range(1,9))
# solution 2: full party of n+1
F2=[m for m in range(2,60) if shakes(m-1)<50<shakes(m)]; assert F2==[11]; assert arr[11]-50==5 and 10-5==5
assert shakes(F2[0]-1)==arr[10]==45<50 and [v for v in arr if v<50][-1]==45   # one guest fewer = the entry just before
# traps
left={c:50-c for c in C if c!=5}; assert left=={4:46,6:44,9:41,10:40}
assert not any(v in {shakes(n) for n in range(60)} for v in left.values())
has(*[f"leaves {left[c]}" for c in (4,6,9)]); assert 10-1==9
assert solve(31)==[(8,3)]
has(f"9 guests make {arr[9]}", f"8 guests make {arr[8]}", f"7 guests make only {arr[7]}. Max would need {31-arr[7]}", f"take {arr[8]} away from 31"); assert 31-arr[7]>7

print('all checks pass')
