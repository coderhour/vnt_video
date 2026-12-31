"""verify.py for amc_practice_amc8_arithmetic_template:c1-487"""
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

CH,ci=[10,15,20,30,40],1
def solve(a,b,t,c,d,u):  # aL+bS=1/t, cL+dS=1/u -> hours alone (L,S)
    k=a*d-b*c; return 1/((F(d,t)-F(b,u))/k), 1/((F(a,u)-F(c,t))/k)
L,S1=solve(3,2,4,1,4,6); assert L==CH[ci]==15 and S1==40
K=120; r1,r2=K//4,K//6; assert (r1,r2)==(30,20) and K%4==K%6==0
assert (2*3,2*2,2*r1)==(6,4,60) and 60-r2==40 and 6-1==5 and F(40,5)==8 and F(K,8)==15
assert 3*8==24 and r1-24==6 and F(6,2)==3 and 8+4*3==20==r2
said('sol1-match','60 liters','empty 40 liters','empties 8'); said('sol1-check','24 liters','leaves 6','3 each')
# pump hours
a,b,c,d=3*4,2*4,1*6,4*6; assert (a,b,c,d)==(12,8,6,24) and a-c==6 and d-b==16
assert 16*F(1,S1)==6*F(1,L) and 8*F(1,S1)==3*F(1,L) and a+3==15
said('sol2',f'{a} large pump hours, plus {b} small',f'{c} large pump hours, plus {d} small','6 fewer','16 more')
# traps: E 40 small alone; A 10=4+6, 3 pumps at 12 l/h beat 30; C 20, D 30 = our liters per hour
assert S1==F(K,3)==40 and 4+6==10 and F(K,10)==12 and 3*12>r1 and {r1,r2}=={20,30}
VL,VS=solve(2,1,6,1,3,7); assert VL==14 and VS>0
P=420; assert P//6==70 and P//7==60 and P%6==P%7==0 and 3*70==210 and (3*2,3*1)==(6,3) and 210-60==150 and F(150,5)==30 and F(P,30)==14 and 70-2*30==10 and 30+3*10==60
print('ok')
# figure: pump icons are fixed-size blocks (large 110 px, small 70 px), not drawn to the 8/3 speed ratio; no labelled length is a ruler
assert abs(110/70-F(8,3))>1
