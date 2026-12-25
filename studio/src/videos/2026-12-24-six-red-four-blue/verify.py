"""counting c1-690: 6 red + 4 blue flags in a row, no two blue adjacent. Brute force over blue positions."""
import json,os,sys
from itertools import permutations,combinations
from math import comb,factorial as f
HERE=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,'/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts'); import tts
N=json.load(open(HERE+'/narration.json'))
CAP={s['id']:[N['captions'].get(t) or tts.caption(t,True) for t in s['lines']] for s in N['scenes']}
def say(scene,i,text):
    """the line as captioned must contain this text, built from derived numbers"""
    assert text in CAP[scene][i],(scene,i,text,CAP[scene][i])
def hidden(value,scenes):
    import re
    for s in scenes:
        for c in CAP[s]: assert not re.search(rf'\b{value}\b',c),(value,s,c)
CH=[21,35,56,126,210]; CI=1
def rows(r,b): return [c for c in combinations(range(r+b),b) if all(y-x>1 for x,y in zip(c,c[1:]))]
G=rows(6,4); A=len(G); assert A==CH[CI]==comb(7,4)
inner=6-1; g=inner+2
say('sol1-gaps',2,f"{inner} gaps between"); say('sol1-gaps',3,f"{inner} plus 2 is {g} gaps"); say('sol1-rule',1,f"pick 4 of the {g} gaps")
o=len(list(permutations(range(g),4))); say('sol1-count',0,f"{o}"); say('sol1-count',2,f"That's {f(4)}"); say('sol1-count',3,f"{o} over {f(4)}"); assert o//f(4)==A
say('sol1-count',4,f"{A} rows! Choice {'ABCDE'[CI]}")
# solution 2: gluing a red behind the first three blues is a bijection with choices of 4 places out of 7
def word(c): return ''.join('B' if i in c else 'R' for i in range(10))
W={word(c) for c in G}; assert all(w[i+1]=='R' for w in W for i in [j for j,x in enumerate(w) if x=='B'][:-1])
built=set()
for p in combinations(range(7),4): built.add(''.join(('BR' if i!=p[-1] else 'B') if i in p else 'R' for i in range(7)))
assert built==W
# the bare blue must come last: with it anywhere else among the blues, some orders do put two blues together
loose={''.join(t) for t in permutations(['BR']*3+['B']+['R']*3)}
assert any('BB' in x for x in loose) and not any('BB' in x for x in built)
say('sol2',3,"has to be the last blue"); say('sol2',4,"which 4 of the 7 places are blue")
say('sol2',2,f"6 minus 3 is {6-3} loose red flags. {4+3} things"); say('sol2',6,f"{len(built)} again")
assert [comb(g,2),A,comb(g+1,3),comb(9,4),comb(10,4)]==CH and 7*6//2==CH[0] and g-4==3
for i,k in ((0,4),(1,3),(2,0),(4,2)): say('traps',i,f"{'ABCDE'[k]}, {CH[k]},")
say('traps',5,f"{inner} gaps between them. With the 2 ends, that's {g}, not {g+1}")
v=len(rows(5,3)); assert v==comb(6,3) and v not in CH
say('variant-answer',0,"4 gaps between them, plus 2 ends, makes 6 gaps"); say('variant-answer',1,f"is {6*5*4}"); say('variant-answer',2,f"{f(3)} orders. {6*5*4} over {f(3)}"); say('variant-answer',3,f"{v} rows")
hidden(A,['intro','asked','sol1-gaps','sol1-rule']); hidden(v,[k for k in CAP if k!='variant-answer'])
print('ok',A,v)
