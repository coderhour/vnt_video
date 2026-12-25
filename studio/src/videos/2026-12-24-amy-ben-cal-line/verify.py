"""mixed c1-489: six in a row, Amy beside Ben, Cal not beside Amy. Brute force. A=Amy B=Ben C=Cal."""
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
CH=[96,144,192,216,240]; CI=2
nx=lambda s,x,y:abs(s.index(x)-s.index(y))==1
def tog(n): return [s for s in permutations('ABC'+'DEFGH'[:n-3]) if nx(s,'A','B')]
T=tog(6); bad=[s for s in T if nx(s,'A','C')]; good=[s for s in T if not nx(s,'A','C')]; A=len(good); assert A==CH[CI]
assert any(nx(s,'B','C') for s in good)
say('sol1-glue',2,f"is {f(5)}"); say('sol1-glue',3,f"{len(T)} orders")
blocks={''.join(s[s.index('A')-1:s.index('A')+2]) for s in bad}; assert blocks=={'CAB','BAC'} and len(bad)==len(blocks)*f(4)
say('sol1-bad',2,'Cal, Amy, Ben, or Ben, Amy, Cal'); say('sol1-bad',3,f"is {f(4)}"); say('sol1-bad',4,f"{f(4)} times {len(blocks)} is {len(bad)} bad")
say('sol1-total',0,f"{len(T)} minus {len(bad)}"); say('sol1-total',1,f"{A} orders! Choice {'ABCDE'[CI]}")
ends=[s for s in good if s.index('A') in (0,5)]; mid=[s for s in good if s not in ends]
assert len(ends)==2*f(4) and len(mid)==4*2*3*f(3)
say('sol2-end',2,f"2 ends times {f(4)} is {len(ends)}"); say('sol2-middle',3,f"2 times 3 times {f(3)} is {len(mid)//4}. Times 4 middle spots is {len(mid)}"); say('sol2-middle',4,f"{len(ends)} plus {len(mid)}"); say('sol2-middle',5,f"{A} again")
left=[s for s in good if s.index('A')<s.index('B')]; assert 2*len(left)==A
assert [len(left),len(mid),A,len(T)-f(4),len(T)]==CH
for i,k in ((0,4),(1,3),(3,1),(4,0)): say('traps',i,f"{'ABCDE'[k]}, {CH[k]},")
say('traps',2,f"only {f(4)} bad orders, not {len(bad)}"); say('traps',5,f"{len(left)} orders")
vt=tog(5); vb=[s for s in vt if nx(s,'A','C')]; v=len(vt)-len(vb)
assert v not in CH and len(vb)==f(3)*2
say('variant-answer',0,f"{f(4)} orders, times 2 flips. That's {len(vt)}"); say('variant-answer',1,f"3 pieces make {f(3)} orders"); say('variant-answer',2,f"{len(vb)} bad orders. {len(vt)} minus {len(vb)}"); say('variant-answer',3,f"{v} orders")
hidden(A,['intro','asked','sol1-glue','sol1-bad']); hidden(v,['variant','try2'])
print('ok',A,v)
