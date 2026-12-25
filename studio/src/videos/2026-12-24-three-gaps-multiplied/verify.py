"""Derives every spoken number, then checks the derived pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])

f=lambda a,b,c:(a-b)*(b-c)*(c-a)
ch=[9,15,21,27,30]; vals={f(a,b,c) for a in range(80) for b in range(80) for c in range(80)}
assert [x for x in ch if x in vals]==[30] and ch[4]==30 and all(v%2==0 for v in vals)   # gaps up to 79 cover every factor of a choice
say('question',3,'9, 15, 21, 27, or 30'); assert all(x%2 for x in ch[:4]) and f(0,3,5)==30 and (0-3,3-5,5-0)==(-3,-2,5)
for a in range(2):
    for b in range(2):
        for c in range(2): assert 0 in((a-b)%2,(b-c)%2,(c-a)%2)      # parity proof, all 8 cases
def splits(n): return [(x,y,n//x//y) for x in range(1,n+1) for y in range(x,n+1) if n%(x*y)==0 and n//x//y>=y]
assert all(x+y!=z for n in ch[:4] for x,y,z in splits(n)) and (2,3,5) in splits(30) and 2+3==5
for i,t in((1,(1,3,3)),(2,(1,3,5)),(3,(1,3,7))): assert t in splits(ch[i-1]); say('traps',i,ch[i-1],' × '.join(map(str,t)),f'make {t[0]+t[1]}, not {t[2]}')
assert 3**3==27 and 3+3==6
v=[35,45,56,63,75]; assert [x for x in v if x in vals]==[56] and [x for x in v if x%2==0]==[56] and f(0,1,8)==56 and 1+7==8
assert (0-1,1-8,8-0)==(-1,-7,8); say('variant-answer',3,'0, 1, and 8','−1 times −7 times 8')
say('variant',1,'35, 45, 56, 63, or 75'); say('variant-answer',4,56)
print('ok')
