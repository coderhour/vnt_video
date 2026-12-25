"""c1-737: two-digit N, no zero digits, 24N = 42*reverse(N)"""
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

def sols(p,q): return [n for n in range(11,100) if n%10 and p*n==q*int(str(n)[::-1])]
C=[1,2,3,4,5]; ci=3
S=sols(24,42); assert len(S)==C[ci]==4 and S==[21,42,63,84]
assert all(n//10==2*(n%10) for n in S)
say('question',seq(C,', or '))
assert 24*31!=42*13; say('asked',w(24*31),w(42*13))
# coefficients
assert (24*10,42*10,240-42,420-24)==(240,420,198,396) and 396==2*198
say('sol1-place',w(240)+' x',w(420)+' y'); say('sol1-solve',w(198)+' x equals '+w(396)+' y',seq(S),w(len(S))+' numbers!')
# solution 2: 4N=7R, N=7k, R=4k, difference 3k, multiple of 9
assert 24//6==4 and 42//6==7
for n in S:
    k=n//7; r=int(str(n)[::-1]); assert n==7*k and r==4*k and n-r==3*k and k%3==0
assert all((n-int(str(n)[::-1]))==9*(n//10-n%10) for n in range(11,100) if n%10)
say('sol2',seq(S)+'. Next is '+w(105),seq([int(str(n)[::-1]) for n in S],' and '))
# traps as spoken
assert 42 in S and 2*42==84 in S                       # A: only 42; B: 42 and its double
assert len([n for n in S if n!=42])==3                 # C
assert len(S+[105])==5 and len(str(105))==3            # E
# variant
W=sols(26,62); assert W==[31,62,93] and len(W)==3
assert (260-62,620-26)==(198,594) and 594==3*198 and 3*4==12
say('variant-answer',seq(W),w(len(W))+' numbers!')
# why the list stops, the no-match test, trap B, and the caption-level equations
assert min(y for y in range(1,10) if 2*y>9)==5 and 2*5==10
assert all(4*n==7*int(str(n)[::-1]) for n in S) and [21*k for k in range(1,6)]==S+[105]
assert len({42,2*42})==C[1] and C[0]==1
assert all((26*(10*x+y)==62*(10*y+x))==(x==3*y) for x in range(1,10) for y in range(1,10))
print('OK',len(S),len(W))
