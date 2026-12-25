"""c2-755: touching pairs in a triangle of coins, 10 per side"""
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

def tri(n):
    P=[(r,c) for r in range(n) for c in range(r+1)]; S=set(P)
    D=[(0,1),(1,0),(1,1)]
    by=[sum((r+a,c+b) in S for r,c in P) for a,b in D]
    deg=[sum((r+s*a,c+s*b) in S for a,b in D for s in (1,-1)) for r,c in P]
    # geometric check: centres exactly one diameter apart (squared distance 4 in half-units: dx=2c-r, dy=r, d2=dx^2+3dy^2)
    X=[(2*c-r,r) for r,c in P]
    geo=sum((x-u)**2+3*(y-v)**2==4 for i,(x,y) in enumerate(X) for u,v in X[:i])
    assert geo==sum(by)
    return len(P),by,deg
C=[55,90,135,150,165]; ci=2
n,by,deg=tri(10); ans=sum(by); assert ans==C[ci] and by==[45]*3 and n==55
say('question',seq(C,', or '))
n4,b4,d4=tri(4); assert n4==10 and b4==[6]*3 and sum(b4)==18 and d4.count(6)==1
say('sol1-small',f"three times {w(b4[0])} is {w(sum(b4))} pairs",f"{w(b4[0])} flat pairs")
assert sum(range(1,10))==45==4*10+5; say('sol1-big',w(45),w(ans)+' pairs!')
assert (deg.count(2),deg.count(4),deg.count(6))==(3,24,28) and set(deg)=={2,4,6}
assert 3*8==24 and 55-3-24==28 and 24*4==96 and 28*6==168 and 6+96+168==270==sum(deg) and 270//2==ans
say('sol2',w(96),w(28)+' inside',w(168),w(270)+' touches')
# traps
assert C[0]==n and C[1]==2*45 and C[3]==3*50 and C[4]==3*n
say('traps','Choice A, '+w(n),'Choice B, '+w(90),'would need '+w(50)+' pairs','Choice E, '+w(165)+', is three times '+w(n))
n7,b7,_=tri(7); assert b7==[21]*3 and sum(b7)==63
say('variant-answer',w(21)+' pairs in one direction',w(63)+' pairs!')
# row by row as spoken, and trap D
assert [r-1 for r in range(1,5)]==[0,1,2,3] and 1+9==2+8==3+7==4+6==10 and 150//3==50!=by[0]
assert sum(range(1,11))==n and sum(range(1,7))==b7[0]
print('OK',ans,sum(b7))
