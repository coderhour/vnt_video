"""Verify 2026-12-24-clocks-drift-until-match (arithmetic c2-139): minute-exact clock readings, hour by hour and in between."""
import json,os,re,sys
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.join(D,'../../../../.claude/skills/math-explainer/scripts')); import tts
N=json.load(open(D+'/narration.json')); W=dict(one=1,two=2,three=3,four=4,five=5,six=6,seven=7,eight=8,nine=9,ten=10)
def nums(t):
    c=re.sub(r'AMC 8','',N['captions'].get(t) or tts.caption(t,True)).lower().replace(',','')
    return [W.get(x) or int(x) for x in re.findall(r'\d+|\b(?:'+'|'.join(W)+r')\b',c)]
def said(scene,line,want):
    """every derived number is spoken in that line, in this order"""
    t=next(s for s in N['scenes'] if s['id']==scene)['lines'][line-1]; it=iter(nums(t))
    assert all(w in it for w in want),(scene,line,want,t)
def unsaid(n,before):
    """the answer is not spoken as a result before its reveal (the choice list may name it)"""
    for s in N['scenes']:
        for k,t in enumerate(s['lines'],1):
            if (s['id'],k)==before: return
            if s['id']!='question': assert n not in nums(t),(s['id'],k,t)

from fractions import Fraction as F
def matches(g,l,upto):
    """times (hours) when a clock gaining g min/h and one losing l min/h read the same on a 12-hour face"""
    out=[F(720*k,g+l) for k in range(1,99) if F(720*k,g+l)<=upto]
    for t in out: assert (60*t+g*t-(60*t-l*t))%720==0
    whole=[h for h in range(1,upto+1) if ((60+g)*h-(60-l)*h)%720==0]   # independent: every whole hour
    assert whole==[t for t in out if t==int(t)]
    return out
CH=[144,240,288,360,720]; M=matches(2,3,720); assert M[0]==144==CH[0]
said('question',3,[2,3]); said('question',4,[12]); said('question',6,CH[:3]); said('question',7,CH[3:])
said('sol1',2,[1,2,3]); said('sol1',3,[2,3,5]); said('sol1',4,[5,2,10,3,15]); assert [(2+3)*h for h in(1,2,3)]==[5,10,15]
said('sol1-match',3,[12,60,720]); said('sol1-match',4,[5,720,5]); said('sol1-match',5,[720//5]); assert 720%5==0
said('sol2',2,[1,60,60,5,12,12,1]); said('sol2',3,[12,12,12,144]); assert 60//5==12 and 12*12==144
# check, set at noon
assert 144==6*24; a,b=2*144,3*144; assert (a,b)==(288,432) and divmod(a,60)==(4,48) and divmod(b,60)==(7,12) and divmod(720-b,60)==(4,48)
said('check',1,[144,6]); said('check',2,[2,144,a]); said('check',3,[4,48,4,48]); said('check',4,[3,144,b]); said('check',5,[7,12,12,7,12,4,48])
# traps
assert (720//3,720//2,720/F(5,2),12*60)==(CH[1],CH[3],CH[2],CH[4]) and M[1]==288 and 240 not in M and 360 not in M
said('traps',1,[240,720,3]); said('traps',2,[360,720,2]); said('traps',4,[288,2]); said('traps',6,[720])
# variant
V=matches(5,4,400); assert V[0]==80; said('variant',2,[5,4]); said('variant-answer',1,[5,4,9]); said('variant-answer',2,[720,9]); said('variant-answer',3,[80]); said('variant-answer',4,[5*80,4*80,720]); assert 9*80==720
# off-scale rule: before the pause the faces show at most 3 hours of drift (15 of 720 minutes)
assert 5*3*20<720
unsaid(144,('sol1-match',5))
for sc in N['scenes']:
    for k,t in enumerate(sc['lines'],1): assert 80 not in nums(t) or (sc['id'],k)==('variant-answer',3),t
# faces drawn in asked L1
assert [divmod(720+62*h,60) for h in(1,2,3)]==[(13,2),(14,4),(15,6)] and [divmod(720+57*h,60) for h in(1,2,3)]==[(12,57),(13,54),(14,51)]
# the check is of the FIRST match: no earlier time brings the gap to a multiple of 720
assert all(5*h%720 for h in range(1,144)) and M[1]==2*M[0]==CH[2]
print('OK 144 (A); variant 80')
