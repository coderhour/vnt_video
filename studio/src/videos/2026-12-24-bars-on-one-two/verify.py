"""Derives every spoken number, then checks the derived pieces against the captions."""
import json,os,sys
from fractions import Fraction as F
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D+'/../../../../.claude/skills/math-explainer/scripts')
import tts
N=json.load(open(D+'/narration.json')); C=N.get('captions',{})
S={s['id']:[C.get(l) or tts.caption(l,True) for l in s['lines']] for s in N['scenes']}
def say(scene,line,*parts):
    for p in parts: assert str(p) in S[scene][line],(scene,line,p,S[scene][line])

def val(pre,rep): # 0.pre(rep)
    x=F(int(pre or 0),10**len(pre)); return x+(F(int(rep),10**len(rep)-1)/10**len(pre) if rep else 0)
def dig(p,r,n=6): return (p+(r or '0')*n)[:n]
P=dict(a=('','12'),b=('1','2'),c=('12',''),d=('','121'),e=('12','1'))
v={k:val(*p) for k,p in P.items()}; o=sorted(v,key=v.get); assert o==list('cedab') and 'abcde'.index(o[2])==3
g={k:dig(*p) for k,p in P.items()}
say('sol1-write',1,'0.'+g['a'],'0.'+g['b']); say('sol1-write',2,'0.'+g['c']); say('sol1-write',3,'0.'+g['d']); say('sol1-write',4,'0.'+g['e'])
assert {x[:2] for x in g.values()}=={'12'} and {k:x[2] for k,x in g.items()}==dict(a='1',b='2',c='0',d='1',e='1')
assert (g['a'][3],g['d'][3],g['e'][3])==('2','1','1') and g['d'][:4]==g['e'][:4] and (g['d'][4],g['e'][4])==('2','1')
say('sol1-compare',5,f'{o[0]}, then {o[1]}'); say('sol1-compare',6,'number '+o[2])
# solution 2: remove 0.12, times 100
w={k:(x-F(12,100))*100 for k,x in v.items()}
assert w==dict(a=F(12,99),b=F(22,99),c=0,d=F(112,999),e=F(1,9)) and F(1,9)==F(11,99)==F(111,999)
assert w['a']-w['e']==F(1,99) and w['d']-w['e']==F(1,999)
for k,t in dict(a='12',d='112',e='1',b='2').items(): assert w[k]==F(int(t),10**len(t)-1)
assert 0<w['d']-w['e']<w['a']-w['e']<w['b']-w['e']
say('sol2',4,'12/99'); say('sol2',5,'112 repeating','112/999'); say('sol2',6,'111/999')
# traps: A = d and a swapped; C = bars ignored; E = d and e swapped
assert ['c','e','a','d','b'][2]=='a' and ['c','d','e','a','b'][2]=='e'
assert sorted(float('0.'+p+r) for p,r in P.values())[2]==0.12
assert max(v,key=v.get)=='b'
Q=dict(a=('','37'),b=('3','7'),c=('37',''),d=('','377'),e=('37','3'))
u={k:val(*p) for k,p in Q.items()}; o=sorted(u,key=u.get); assert o[2]=='a' and set(o[:2])=={'c','e'} and set(o[3:])=={'b','d'}
h={k:dig(*p) for k,p in Q.items()}; assert {x[:2] for x in h.values()}=={'37'}
assert {k:x[2] for k,x in h.items()}==dict(a='3',b='7',c='0',d='7',e='3') and (h['a'][3],h['e'][3])==('7','3')
say('variant-answer',4,'number '+o[2])
print('ok')
