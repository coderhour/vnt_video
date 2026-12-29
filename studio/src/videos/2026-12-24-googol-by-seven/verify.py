"""Bank mixed c1-332: remainder of 10^100 divided by 7; choices 1,2,3,4,6; index 3."""
C=[1,2,3,4,6]; ans=10**100%7
assert ans==C[3]==4 and len(str(10**100))==101
def lap(m):                       # last remainder times ten, take out m, until it comes back
    r=10%m; out=[]; steps=[]
    while True:
        out.append(r); steps.append((r*10, r*10-r*10%m, r*10%m)); r=r*10%m
        if r==out[0]: return out,steps
L,S=lap(7)
assert L==[3,2,6,4,5,1] and all(L[k]==10**(k+1)%7 for k in range(6))
assert S==[(30,28,2),(20,14,6),(60,56,4),(40,35,5),(50,49,1),(10,7,3)]   # spoken splits
q,r=divmod(100,len(L)); assert (q,q*6,r)==(16,96,4) and L[r-1]==ans
assert 7*1428==9996==10**4-4
assert L[4-1]==4 and L[1-1]==3!=1                  # step four leaves four by luck; step one leaves three
# solution 2
assert 7*142857==999999
for n in range(1,3000): assert (n*10**6-n)%7==0
n=10**100; chops=0
while n>=10**6 and n%10**6==0 and n!=10**4: n//=10**6; chops+=1; assert n%7==ans
assert (chops,n)==(16,10**4)
# traps: C first step, B step two, E step three, A exponent a multiple of six
assert (C[2],C[1],C[4],C[0])==(L[0],L[1],L[2],L[5]) and 100%6==4
# variant 10^50 by 13
M,T=lap(13)
assert M==[10,9,12,3,4,1] and T[:5]==[(100,91,9),(90,78,12),(120,117,3),(30,26,4),(40,39,1)]
assert divmod(50,6)==(8,2) and 8*6==48 and M[1]==10**50%13==9
# on-screen layout of the zeros: 4 rows of 24 (four sixes) and 4 more; nothing is drawn to scale, so no figure can be measured
assert 4*24+4==100 and 4*24==16*6 and 5*20==100
print('ok: D, 4; variant 9')
