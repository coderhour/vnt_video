"""18n a perfect cube, n < 200: 2 (B). Variant 50n, n < 600: 3."""
CH=[1,2,3,4,16]; IDX=1
CUBES={k**3 for k in range(1,1000)}
def sol(m,lim): return [n for n in range(1,lim) if m*n in CUBES]
A=sol(18,200); assert A==[12,96] and len(A)==CH[IDX]==2
# sol1: cubes of multiples of six
roots=[k for k in range(1,200) if k**3%18==0]; assert roots==list(range(6,200,6)) and roots[:3]==[6,12,18]
assert [k**3//18 for k in roots[:3]]==[12,96,324] and 6**3==216 and 12**3==1728 and 18==2*3*3
assert all(k%p==0 for p in (2,3) for k in range(1,500) if k**3%p==0) and 18**3//18==18*18==324
# sol2: smallest n, then times cubes
assert sol(18,10**4)==[12*k**3 for k in range(1,10) if 12*k**3<10**4] and 2*2*3==12
assert [k**3 for k in (1,2,3)]==[1,8,27] and 12*8==96 and 12*27>200
# traps
full=sol(18,10**4); assert full[2]==324 and full[3]==12*64==768
assert len(A[:1])==CH[0] and len(full[:3])==CH[2] and len(full[:4])==CH[3]
assert len(range(12,200,12))==16==CH[4]
assert 18*24==432 and 432 not in CUBES and 7**3==343<432<512==8**3
# variant
B=sol(50,600); assert B==[20,160,540] and len(B)==3 and sol(50,2000)[3]==20*64==1280 and 50==2*5*5 and 2*2*5==20
print('OK',A,B)
