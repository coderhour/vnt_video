"""counting c1-211: six friends, round table, Ann beside Ben, Ann not beside Cal. Brute force."""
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
CH=[24,36,48,72,96]; CI=1
def seat(n):  # rotations removed: person A fixed in chair 0
    P='ABC'+'DEFGHIJ'[:n-3]
    return [('A',)+p for p in permutations(P[1:])]
def by(s,x,y): n=len(s); return (s.index(x)-s.index(y))%n in (1,n-1)
S=seat(6); good=[s for s in S if by(s,'A','B') and not by(s,'A','C')]
# independent: numbered chairs, then one representative per rotation class
full=[p for p in permutations('ABCDEF') if by(p,'A','B') and not by(p,'A','C')]
assert len({min(p[k:]+p[:k] for k in range(6)) for p in full})==len(good)==CH[CI]
A=len(good)
# solution 1
side=len({s.index('B') for s in good}); other={s[-1] if s[1]=='B' else s[1] for s in good}; rest=A//(side*len(other))
assert other==set('DEF') and rest==f(3)
say('sol1-beside',0,f"{side} choices"); say('sol1-beside',2,f"{len(other)} choices"); say('sol1-rest',1,f"3 times 2 times 1 is {rest} ways")
say('sol1-rest',2,f"{side} times {len(other)} times {rest}"); say('sol1-rest',3,f"{A} seatings! Choice {'ABCDE'[CI]}")
# solution 2
tog=[s for s in S if by(s,'A','B')]; bad=[s for s in tog if by(s,'A','C')]
assert all({s[1],s[-1]}=={'B','C'} for s in bad) and len(bad)==2*f(3)
say('sol2-together',2,f"is {f(4)}. Times 2 is {len(tog)} seatings"); say('sol2-bad',2,f"2 times {f(3)} is {len(bad)} bad seatings. Take them away: {len(tog)} minus {len(bad)}")
say('sol2-bad',3,f"{len(tog)-len(bad)} again")
# traps
noBen=[s for s in S if not by(s,'A','C')]; calB=[s for s in good if not by(s,'B','C')]
assert len({s.index('C') for s in noBen})==3 and len(noBen)==3*f(4)
assert len({s.index('C') for s in calB if s[1]=='B'})==2 and len(calB)==2*2*f(3)
assert len({s.index('C') for s in good if s[1]=='B'})==3 and any(by(s,'B','C') for s in good)
say('traps',0,f"C, {len(tog)},"); say('traps',1,f"D, {len(noBen)},"); say('traps',2,f"3 times {f(4)}"); say('traps',3,f"A, {len(calB)},"); say('traps',4,f"2 times 2 times {f(3)}"); say('traps',5,f"E, {CH[4]}, is just too big. Only {len(tog)}")
assert [len(calB),A,len(tog),len(noBen)]==CH[:4] and CH[4]>len(tog)
# variant
v=[s for s in seat(7) if by(s,'A','B') and not by(s,'A','C')]
assert len(v)==2*4*f(4) and len(v) not in CH
say('variant-answer',2,f"2 times 4 times {f(4)}"); say('variant-answer',3,f"{len(v)} seatings")
hidden(A,['intro','asked','sol1-fix','sol1-beside']); hidden(len(v),[k for k in CAP if k!='variant-answer'])
print('ok',A,len(v))
