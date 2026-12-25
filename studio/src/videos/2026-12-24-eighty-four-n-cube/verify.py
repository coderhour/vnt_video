"""c1-275: smallest n with 84n a perfect cube; number of divisors of n"""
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

def small(m):
    # least cube that is a multiple of m
    r=1
    while r**3%m: r+=1
    return r,r**3//m
div=lambda n:[d for d in range(1,n+1) if n%d==0]
C=[6,9,12,18,27]; ci=3
r,n=small(84); D=div(n); assert (r,n)==(42,882) and len(D)==C[ci]==18
assert not any(round((84*k)**(1/3))**3==84*k for k in range(1,882))
assert 84==2**2*3*7 and n==2*3**2*7**2 and n==42**2//2 and 84==2*42 and 2*3*3==18
say('question',seq(C,', or ')); say('sol1-find',w(n)); say('sol1-count',w(18)+' divisors!')
odd=[d for d in D if d%2]; assert len(odd)==9 and sorted(odd+[2*d for d in odd])==D
say('sol2',seq(odd,' and '),w(n)+' again')
# traps
A,B,G,E=n//9,n//2,n//7,2**2*3**2*7**2
assert (A,B,G)==(98,441,126) and [len(div(k)) for k in (A,B,G,E)]==[6,9,12,27]
assert all(round((84*k)**(1/3))**3!=84*k for k in (A,B,G,E))
say('traps',w(98)+', with six',w(441)+', with nine',w(126)+', with twelve','Choice E, '+w(27))
r2,n2=small(120); assert (r2,n2)==(30,225) and n2==3**2*5**2 and len(div(n2))==9 and 120==2**3*3*5 and 120*225==27000==30**3
say('variant-answer',w(225),w(27000)+': '+w(30)+' cubed',w(9)+' divisors!')
# exactly one 2 in n, so the doubles are all the even divisors; cubing triples exponents
assert n%2==0 and n%4 and min(k for k in range(1,200) if k%2==k%3==k%7==0)==42 and 42**3==84*n
say('sol2','since n has a single two',w(9)+' more')
print('OK',len(D),len(div(n2)))
