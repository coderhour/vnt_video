"""c1-391: 30-tooth gear on a 42-tooth gear; how many large teeth does one painted tooth touch?"""
import json,os,re
N=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'narration.json')))
SC={s['id']:' '.join(s['lines']) for s in N['scenes']}
O='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
T='x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def w(n):
    if n<20: return O[n]
    if n<100: return T[n//10]+('-'+O[n%10] if n%10 else '')
    if n<1000: return O[n//100]+' hundred'+(' '+w(n%100) if n%100 else '')
    return w(n//1000)+' thousand'+(' '+w(n%1000) if n%1000 else '')
def seq(L,last=', '): return ', '.join(map(w,L[:-1]))+last+w(L[-1])
def say(scene,*parts):
    """every part (built from computed numbers) is really spoken in that scene"""
    for p in parts: assert p.lower() in SC[scene].lower(),(scene,p)

from math import gcd
def visits(s,L):
    # turn tooth by tooth: contact k joins small tooth k%s and large tooth k%L; painted = small tooth 0
    seen=[]
    for k in range(3*s*L):
        if k%s==0 and k%L not in seen: seen.append(k%L)
    return seen
C=[5,6,7,35,42]; ci=2
v=visits(30,42); ans=len(v)
assert ans==C[ci]==42//gcd(30,42)
assert v==[0,30,18,6,36,24,12]
say('question',seq(C,', or '))
say('sol1-step','from zero to '+w(41))
say('sol1-list',seq(v),w(ans)+' teeth!')
raw=[a+30 for a in v]; assert raw==[30,60,48,36,66,54,42]          # sums spoken before wrapping
assert [r%42 for r in raw]==v[1:]+[0]
for r in (60,48,66,54,42): say('sol1-list',w(r))
g=gcd(30,42); assert sorted(v)==list(range(0,42,g)) and g==6
say('sol2',seq(sorted(v)),f"blocks of {w(g)}. That's {w(42//g)} blocks, and each step is {w(30//g)} blocks")
assert gcd(5,7)==1
# traps
assert 30//g==C[0]; assert g==C[1]; assert C[3]==42-ans; assert C[4]==42 and 1 not in v and 1%6
say('traps','Choice A, '+w(30//g),'Choice B, '+w(g),'Choice D, '+w(42-ans),'Choice E, '+w(42))
# variant
u=visits(16,36); assert len(u)==9==36//gcd(16,36) and gcd(16,36)==4 and sorted(u)==list(range(0,33,4))
say('variant-answer','up to '+w(max(u)),w(len(u))+' teeth!')
# pre-pause gear picture is a sketch: drawn tooth counts 12 and 17, not a choice and no common factor that hints at 7
assert not {12,17,17//gcd(12,17)}&set(C)
# solution 2: steps of 5 blocks on a ring of 7 first come home after 7 steps, having hit every block
assert next(m for m in range(1,50) if 5*m%7==0)==7 and {5*m%7 for m in range(7)}==set(range(7))
say('sol2','it takes '+w(7)+' steps to get back')
print('OK',ans,len(u))
