"""Bank number_theory c1-184: smallest odd integer with exactly 10 divisors; choices 243,405,675,1875,19683; index 1."""
C=[243,405,675,1875,19683]
divs=lambda n:[d for d in range(1,n+1) if n%d==0]
def first(k): 
    n=1
    while len(divs(n))!=k: n+=2
    return n
ans=first(10); assert ans==C[1]==405
assert divs(15)==[1,3,5,15] and divs(6)==[1,2,3,6] and divs(24)==[1,2,3,4,6,8,12,24] and 24==2*2*2*3 and (3+1)*(1+1)==8
def shapes(k,m=None):
    if k==1: return [[]]
    return [[f]+s for f in range(min(k,m or k),1,-1) if k%f==0 for s in shapes(k//f,f)]
assert shapes(10)==[[10],[5,2]] and shapes(9)==[[9],[3,3]]
assert 3**9==19683 and 5**4==625>405 and 3**4==81 and 81*5==405
P=[3,5,7,11,13,17,19,23]
assert min(p**4*q for p in P for q in P if p!=q)==405
# solution 2: smaller divisors of each pair, stop at 21
assert divs(243)==[1,3,9,27,81,243] and len(divs(243))==6
assert [(d,405//d) for d in range(1,21) if 405%d==0]==[(1,405),(3,135),(5,81),(9,45),(15,27)]
assert 21*21>405>19*19 and len(divs(405))==10 and C==sorted(C)
# traps
assert 243==3**5 and 675==3**3*5**2 and len(divs(675))==4*3==12
assert 1875==5**4*3 and len(divs(1875))==10 and 3**4*5<1875
assert 19683==3**9 and len(divs(19683))==10
# variant
assert 3**8==6561 and 3**2*5**2==9*25==225==first(9)==min(6561,225)
print('ok: B, 405; variant 225; sign-off teaser',first(6)); assert first(6)==45
