"""counting c1-698: choose 3 of 8 chairs in a circle, none adjacent. Brute force."""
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
CH=[10,16,20,24,56]; CI=1
def circ(n,k): return [c for c in combinations(range(1,n+1),k) if not any((b-a)%n in (1,n-1) for a,b in combinations(c,2))]
def row(n,k): return [c for c in combinations(range(1,n+1),k) if all(b-a>1 for a,b in zip(c,c[1:]))]
G=circ(8,3); A=len(G); assert A==CH[CI]
assert (1,3,5) in G and (2,4,6) in G
i1=[c for c in G if 1 in c]; o1=[c for c in G if 1 not in c]
assert len(i1)==len(row(5,2))==comb(4,2) and len(o1)==len(row(7,3))==comb(5,3)
assert {x for c in i1 for x in c}-{1}=={3,4,5,6,7} and {x for c in o1 for x in c}==set(range(2,9))
say('sol1-gaps',0,f"5 seats minus 2 picks is {5-2} empty seats"); say('sol1-gaps',0,f"{5-2+1} gaps, counting both ends"); say('sol1-gaps',2,f"4 gaps times 3 gaps is {4*3}"); say('sol1-gaps',2,f"{len(i1)} ways")
say('sol1-case-out',1,f"{7-3} empty seats. That makes {7-3+1} gaps"); say('sol1-case-out',2,f"is {len(o1)}")
say('sol1-total',0,f"{len(i1)} plus {len(o1)}"); say('sol1-total',1,f"{A} ways! Choice {'ABCDE'[CI]}")
# star: gaps clockwise from the starred pick
stars=[(c,s) for c in G for s in c]
prof={tuple(((sorted(x-s if x>=s else x-s+8 for x in c)+[8])[k+1]-(sorted(x-s if x>=s else x-s+8 for x in c)+[8])[k]-1) for k in range(3)) for c,s in stars}
assert all(sum(p)==5 and min(p)>=1 for p in prof)
same=[p for p in prof if max(p)==3]; diff=[p for p in prof if max(p)==2]; assert len(same)==len(diff)==3 and len(prof)==6
say('sol2',2,f"{len(same)} ways"); say('sol2',3,f"{len(diff)} ways again. That's {len(prof)} ways"); say('sol2',4,f"8 star seats times {len(prof)} is {len(stars)}"); say('sol2',5,f"{len(stars)} over 3"); say('sol2',6,f"{len(stars)//3} again")
R=row(8,3); extra=[c for c in R if c not in G]
assert len(R)==comb(6,3) and sorted(extra)==[(1,m,8) for m in range(3,7)]
assert [len(o1),A,len(R),len(R)+len(extra),comb(8,3)]==CH
say('traps',0,f"{len(o1)} is what you'd get"); say('traps',0,f"Those {len(i1)} count too"); say('traps',1,f"{len(R)} treats"); say('traps',1,f"{8-3} empty seats make {8-3+1} gaps"); say('traps',2,f"{len(extra)} extra choices")
say('traps',2,f"seats {extra[0][1]} to {extra[-1][1]}"); say('traps',3,f"{len(R)+len(extra)} adds those {len(extra)}"); say('traps',3,f"{len(R)} minus {len(extra)} is {A}"); say('traps',4,f"{comb(8,3)} ignores")
v=circ(11,3); vi=[c for c in v if 1 in c]; vo=[c for c in v if 1 not in c]
assert len(vi)==len(row(8,2))==comb(7,2) and len(vo)==len(row(10,3))==comb(8,3) and len(v) not in CH
say('variant-answer',1,f"is {len(vi)}"); say('variant-answer',3,f"is {len(vo)}"); say('variant-answer',4,f"{len(vi)} plus {len(vo)}"); say('variant-answer',5,f"{len(v)} ways")
hidden(A,['intro','asked','sol1-split','sol1-case-in','sol1-gaps','sol1-case-out']); hidden(len(v),[k for k in CAP if k!='variant-answer'])
print('ok',A,len(v))
