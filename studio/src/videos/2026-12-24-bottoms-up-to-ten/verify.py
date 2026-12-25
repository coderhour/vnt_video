"""verify.py for amc_practice_amc8_mock_test_template:c2-575"""
import json,os,re,sys
from math import gcd
from fractions import Fraction as F
H=os.path.dirname(os.path.abspath(__file__)); N=json.load(open(H+'/narration.json'))
sys.path.insert(0,H+'/../../../../.claude/skills/math-explainer/scripts'); import tts
S={s['id']:' '.join(tts.digits(l) for l in s['lines']) for s in N['scenes']}; C={s['id']:' '.join(N['captions'].get(l) or tts.caption(l,True) for l in s['lines']) for s in N['scenes']}
def said(scene,*xs):
    """each derived text is in that scene's captions"""
    for x in xs: assert str(x) in C[scene],(scene,x)
W=lambda L,last=' and ':', '.join(map(str,L[:-1]))+last+str(L[-1])

CH,ci=[27,31,36,45,55],1
red={b:[a for a in range(1,b) if gcd(a,b)==1] for b in range(2,16)}; out={b:[a for a in range(1,b) if gcd(a,b)>1] for b in red}
cnt=[len(red[b]) for b in range(2,11)]
assert sum(cnt)==CH[ci]==31==len({F(a,b) for b in range(2,11) for a in range(1,b)})
said('question','27, 31, 36, 45, or 55'); assert gcd(5,8)==1 and gcd(6,8)==2
said('sol1-start','Bottom 2: only top 1. Bottom 3: tops '+W(red[3])+'. Bottom 4: tops '+W(red[4]),W(red[5])+": that's 4 tops",W(out[6])+' share','Only '+W(red[6]))
said('sol1-rest',W(red[8])+' are left',W(red[10])+' are left','cross out '+W(out[9]))
assert len(red[7])==6 and len(red[9])==6 and 9-1==8 and len(red[8])==len(red[10])==4
said('sol1-rest',' + '.join(map(str,cnt[:5]))+' = 11',' + '.join(map(str,cnt[5:]))+' = 20'); assert sum(cnt[:5])==11 and sum(cnt[5:])==20
assert sum(range(1,10))==45==sum(b-1 for b in range(2,11)) and all(not out[b] for b in(2,3,5,7))
said('sol2','loses top 2.','6 loses '+W(out[6]),'8 loses '+W(out[8]),'9 loses '+W(out[9]),'10 loses '+W(out[10]))
o=[len(out[b]) for b in range(2,11) if out[b]]; said('sol2',' + '.join(map(str,o))+' = 14'); assert sum(o)==14==45-31 and out[4]==[2]
# traps D 45, E 55 (top may equal bottom, 10/10 included), C 36 (stops at ninths, keeps repeats), A 27 (stops at bottom 9)
assert len([1 for b in range(1,11) for a in range(1,b+1)])==55==sum(range(1,11)) and sum(b-1 for b in range(2,10))==36==sum(range(1,9)) and sum(cnt[:-1])==27==31-4 and F(2,4)==F(1,2)
v=[len(red[b]) for b in range(11,16)]; assert sum(v)==40 and v[0]==10 and v[2]==12
said('variant-answer',W(red[12])+' are left',W(red[14])+'.',' + '.join(map(str,v))); assert sorted([3,6,9,12,5,10])==out[15] and 15-1==14 and len(red[15])==8 and len(red[14])==6 and len(red[12])==4
assert red[2]==[1] and len({F(a,b) for b in red for a in red[b]})==sum(map(len,red.values()))  # no two equal
print('ok')
