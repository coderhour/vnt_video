"""mock c2-782: five in a row, Cal at an end, Ali and Bea not adjacent. Brute force. A=Ali B=Bea C=Cal."""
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
CH=[12,24,36,48,72]; CI=1
def allo(n): return list(permutations('ABC'+'DEFGH'[:n-3]))
ap=lambda s:abs(s.index('A')-s.index('B'))>1
end=lambda s:s.index('C') in (0,len(s)-1)
S=allo(5); good=[s for s in S if end(s) and ap(s)]; A=len(good); assert A==CH[CI]
left=[s for s in good if s[0]=='C']; right=[s for s in good if s[-1]=='C']
pairs=sorted({tuple(sorted((s.index('A'),s.index('B')))) for s in left})
say('sol1-pairs',1,' '.join(f"{a} and {b}." for a,b in pairs)); say('sol1-pairs',1,f"The other {comb(4,2)-len(pairs)} pairs touch")
say('sol1-pairs',2,f"there are {len(pairs)} good pairs"); say('sol1-pairs',2,f"{len(pairs)} times 2 is {2*len(pairs)} ways")
say('sol1-rest',0,f"{2*len(pairs)} times 2 is {len(left)}"); say('sol1-rest',1,f"{len(left)} seatings with Cal on the left"); say('sol1-rest',1,f"{len(right)} more")
say('sol1-rest',2,f"{len(left)} plus {len(right)}"); say('sol1-rest',3,f"{A} seatings! Choice {'ABCDE'[CI]}")
L=[s for s in S if s[0]=='C']; bad=[s for s in L if not ap(s)]
say('sol2-all',1,f"That's {len(L)}"); assert len(L)==A
say('sol2-bad',1,f"3 pieces. 3 times 2 times 1 is {f(3)} orders"); say('sol2-bad',2,f"{f(3)} times 2 is {len(bad)} bad")
say('sol2-bad',3,f"{len(L)} minus {len(bad)} leaves {len(L)-len(bad)} good ones. 2 ends for Cal: 2 times {len(L)-len(bad)}"); say('sol2-bad',4,f"{2*(len(L)-len(bad))} again")
E=[s for s in S if end(s)]; noCal=[s for s in S if ap(s)]; tog=len(S)-len(noCal)
assert [len(left),A,len(E)-len(bad),len(E),len(noCal)]==CH and len(E)-2*len(bad)==A
for i,k in ((0,0),(1,3),(2,2),(4,4)): say('traps',i,f"{'ABCDE'[k]}, {CH[k]},")
say('traps',1,f"2 ends, times {len(L)}"); say('traps',2,f"{len(bad)} bad seatings away from that {len(E)}"); say('traps',5,f"{len(S)} orders. {tog} put Ali next to Bea, and that leaves {len(noCal)}")
v=[s for s in allo(6) if end(s) and ap(s)]; vl=[s for s in allo(6) if s[0]=='C']; vb=[s for s in vl if not ap(s)]
assert len(v)==2*(len(vl)-len(vb)) and len(v) not in CH and len(vb)==f(4)*2
say('variant-answer',0,f"{len(vl)} ways"); say('variant-answer',1,f"4 pieces, {f(4)} orders, times 2 flips. That's {len(vb)} bad"); say('variant-answer',2,f"{len(vl)} minus {len(vb)} is {len(vl)-len(vb)}")
say('variant-answer',3,f"{len(v)} seatings")
hidden(A,['intro','asked','sol1-cal','sol1-pairs']); hidden(len(v),[k for k in CAP if k!='variant-answer'])
print('ok',A,len(v))
