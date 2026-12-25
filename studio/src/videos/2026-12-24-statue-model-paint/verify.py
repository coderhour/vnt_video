"""Statue and model, amc_practice_amc8_mixed_template:c1-954."""
import json
from fractions import Fraction as F
b=json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"))
Q=next(q for q in (b if isinstance(b,list) else b["questions"]) if q["id"]=="c1-954")
ch=[int(c.strip("\\()")) for c in Q["choices"]]
assert ch==[100,400,2000,8000,40000]
def surface(a,b,c): return 2*(a*b+b*c+c*a)
def need(model_cm,real_m,ml):                       # scale a real solid (box) and compare surfaces
    k=F(real_m*100,model_cm); m=(F(7),F(4),F(model_cm))
    return F(surface(*[k*x for x in m]),surface(*m))*ml,k
ans,k=need(20,4,5)
assert (ans,k)==(2000,20) and ans==ch[Q["correct_index"]]
assert 4*100==400 and 400//20==20 and 20*20==400 and 400*5==2000
# two jumps
assert 10*2==k and 10*10==100 and 100*5==500 and 2*2==4 and 4*500==2000
# traps as spoken
assert 20*5==ch[0] and k**2==400==ch[1] and k**3*5==40000==ch[4] and k**3==8000==ch[3]
# variant
v,kv=need(50,15,4)
assert (v,kv)==(3600,30) and 15*100==1500 and 1500//50==30 and 30*30==900 and 900*4==3600
# off-scale drawing before the pause: height ratio 2 (and 1.6 for the lighthouse) points at no answer
assert min(ch,key=lambda c:abs(c-5*2**2))==100 and min(ch,key=lambda c:abs(c-5*2**3))==100
assert all(abs(4*1.6**p-c)>50 for p in (1,2,3) for c in ch+[3600])   # lighthouse drawing 1 : 1.6
print("ok: 2000 (C), variant 3600")
