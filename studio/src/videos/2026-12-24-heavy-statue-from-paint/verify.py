"""Paint to weight, amc_practice_amc8_geometry_template:c1-669."""
import json,re
b=json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"))
Q=next(q for q in (b if isinstance(b,list) else b["questions"]) if q["id"]=="c1-669")
ch=[int(re.sub(r"\D","",c)) for c in Q["choices"]]
assert ch==[60,180,540,1080,1620]
def surface(a,b,c): return 2*(a*b+b*c+c*a)
def solve(p1,w1,p2):                                 # scale a box by k until its paint matches, then compare volumes
    m=(2,3,5); ks=[k for k in range(1,200) if surface(*[k*x for x in m])*p1==surface(*m)*p2]
    assert len(ks)==1; k=ks[0]; v=lambda t:t[0]*t[1]*t[2]
    return k,v([k*x for x in m])*w1//v(m)
k,ans=solve(6,20,54)
assert (k,ans)==(3,540) and ans==ch[Q["correct_index"]]
assert 54//6==9==3*3 and 3*3*3==27 and 20*27==540
# nine small statues
assert 9*6==54 and 9*20==180 and 3*180==540 and k**3==k**2*3
# traps as spoken
assert 20*k==ch[0] and 20*k**2==ch[1] and 20*3*3*3*3==20*k**4==ch[4] and 20*54==ch[3]
# variant
kv,v=solve(3,7,48)
assert (kv,v)==(4,448) and 48//3==16==4*4 and 4**3==64 and 64*7==448
# off-scale drawing before the pause: height ratio 1.5
assert min(ch,key=lambda c:abs(c-20*1.5**3))==60 and min(ch,key=lambda c:abs(c-20*1.5**2))==60
print("ok: 540 (C), variant 448")
