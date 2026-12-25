"""Checks for amc_practice_amc8_arithmetic_template:c1-972: brute force, every number and trap the narration states, and the variant."""
import json,os,sys
from fractions import Fraction as F
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(HERE,'../../../../')
sys.path.insert(0,ROOT+'.claude/skills/math-explainer/scripts'); import tts
C=[4, 8, 14, 16, 26]   # bank choices
I=1   # bank correct_index
N=json.load(open(HERE+'/narration.json'))
LINES=[N.get('captions',{}).get(l) or tts.caption(l,True) for s in N['scenes'] for l in s['lines']]
def has(*parts):
    """each computed string is really spoken (captions with digits)"""
    for p in parts:
        p=p.replace(' + ',' plus ').replace(' × ',' times ')
        assert any(p in l for l in LINES), 'not in narration: '+p

def turn(s,g):
    s=list(s); h=F(s[g],2); s[g]-=h
    for i in range(3):
        if i!=g: s[i]+=h/2
    return s
def play(s):
    H=[list(s)]
    for g in range(3): H.append(turn(H[-1],g))
    return H
def solve(end):
    # all whole-number starts with the same total (marbles are conserved)
    t=sum(end)
    return [play((a,b,t-a-b)) for a in range(t+1) for b in range(t-a+1) if play((a,b,t-a-b))[3]==list(end)]
H,=solve((16,16,16)); s,a1,b2,c3=H
assert s[0]==C[I]==8
assert (a1,b2)==([4,16,28],[8,8,32]) and s==[8,14,26]
t=sum(s); has(f"{b2[0]} + {b2[1]} + {b2[2]} is {t}", f"3 × {c3[0]} is {t}", f"The total is still {t}")
has(f"So she gave away {b2[2]-c3[2]}: {c3[0]-b2[0]} to each friend", f"Ann and Ben drop to {b2[0]}, and Cy goes up to {b2[2]}")
has(f"He kept {b2[1]}, so he gave away {a1[1]-b2[1]}: {b2[0]-a1[0]} to each friend")
has(f"Ann drops to {a1[0]}, Ben goes up to {a1[1]}, and Cy drops to {a1[2]}")
has(f"She kept {a1[0]}, so she gave away {s[0]-a1[0]}: {a1[1]-s[1]} to each friend")
has(f"Ben started with {s[1]}, and Cy with {s[2]}")
gb,gc=b2[0]-a1[0],c3[0]-b2[0]; assert c3[0]-gc-gb==a1[0] and 2*a1[0]==s[0] and c3[1]-gc==b2[1]
has(f"minus {gc}, minus {gb}. She had kept {a1[0]}", f"she started with {s[0]}")
# traps: after her turn, Ben's start, the end, Cy's start
assert [C[0],C[2],C[3],C[4]]==[a1[0],s[1],c3[0],s[2]]
has(f"Choice A, {a1[0]}, is", f"Choice C, {s[1]}, is Ben's start, and choice E, {s[2]}, is Cy's", f"Choice D, {c3[0]}, is")
W,=solve((13,10,8)); s,a1,b2,c3=W
assert s==[12,9,10]
has(f"Dan has {c3[0]}, Eve has {c3[1]}, and Fay has {c3[2]}", f"Fay kept {c3[2]}, so she gave {c3[0]-b2[0]} to each friend. Before her turn, Dan had {b2[0]}, and Eve had {b2[1]}")
has(f"Eve kept {b2[1]}, so she gave {b2[0]-a1[0]} to each friend. Before her turn, Dan had {a1[0]}", f"{a1[0]} + {a1[0]}", f"{s[0]} marbles!")

print('all checks pass')
