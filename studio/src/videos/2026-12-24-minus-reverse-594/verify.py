"""c1-779: three-digit N with N - reverse(N) = 594 (leading zeros of the reverse drop)"""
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

def sols(d): return [n for n in range(100,1000) if n-int(str(n)[::-1])==d]
pairs=lambda S: sorted({(n//100,n%10) for n in S},reverse=True)
C=[4,30,36,40,50]; ci=3
S=sols(594); P=pairs(S); assert len(S)==C[ci]==40 and P==[(9,3),(8,2),(7,1),(6,0)]
assert int('250'[::-1])==52 and 6*99==594==600-6 and 600 in S and int('600'[::-1])==6
assert all(100*x+10*y+z-(100*z+10*y+x)==99*(x-z) for x in range(1,10) for y in range(10) for z in range(10))
say('question',seq(C,', or ')); say('sol1-count',*[f"{w(a)} and {w(b)}" for a,b in P],w(len(S))+' numbers!')
# solution 2: column addition reverse + 594 = N
for n in S:
    x,y,z=n//100,n//10%10,n%10
    assert x>z and x+4==z+10 and y+9+1==y+10 and z+5+1==x
# traps
assert len(P)==C[0]
lost=[n for n in S if n%10==0]; assert len(S)-len(lost)==C[1] and lost[:2]==[600,610]
assert len([n for n in S if n//10%10])==C[2] and 802 in S
five=pairs(sols(99*5)); assert len(five)==5 and 10*len(five)==C[4]
say('traps',w(600)+', '+w(610),w(802))
V=sols(297); Q=pairs(V); assert 297==3*99 and len(Q)==7 and len(V)==70 and max(b for a,b in Q)==6
say('variant-answer',"up to six",w(7)+' pairs',w(70)+' numbers!')
# why the pair lists stop, and trap E's five (wrong) pairs
assert all(x-6<0 for x in range(1,6)) and 7+3>9 and all(a-b==5 for a,b in five) and not set(five)&set(P)
assert 802-208==594
print('OK',len(S),len(V))
