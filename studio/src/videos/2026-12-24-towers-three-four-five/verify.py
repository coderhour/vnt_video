"""Bank number_theory c1-507: units digit of 3^(4^5)+4^(5^6)+5^(6^7); choices 0,2,4,6,8; index 0."""
C=[0,2,4,6,8]; e=[4**5,5**6,6**7]; T=[pow(b,x,10) for b,x in zip((3,4,5),e)]
assert T==[1,4,5] and sum(T)==10 and sum(T)%10==C[0]==0
assert (3**e[0]+4**e[1])%10==5                     # the first two computed in full
assert e[0]==1024
import math
size=[x*math.log10(b) for b,x in zip((3,4,5),e)]; assert size[0]<size[1]<size[2]
cyc=lambda b,n:[b**k%10 for k in range(1,n+1)]
assert [3**k for k in range(1,5)]==[3,9,27,81] and cyc(3,8)==[3,9,7,1]*2
assert [4**k for k in range(1,4)]==[4,16,64] and cyc(4,6)==[4,6]*3 and set(cyc(5,20))=={5}
assert e[0]%4==0 and e[1]%2==1
# solution 2
F=[pow(b,x,5) for b,x in zip((3,4,5),e)]; assert F==[1,4,0] and sum(F)==5
assert 81%5==1 and 16%5==1 and e[0]%4==0 and (e[1]-1)%2==0
assert [t%2 for t in T]==[1,0,1] and all(n%10==0 for n in range(0,500,5) if n%2==0)
assert pow(3,e[0],5)==pow(81,e[0]//4,5)==1 and pow(4,e[1],5)==pow(16,(e[1]-1)//2,5)*4%5==4
# traps
m=pow(4,5*6,10); assert 5*6==30 and m==6 and 1+m+5==12 and (T[0]+m+T[2])%10==C[1]
assert T[1]==C[2] and T[0]+T[2]==C[3]==6
nine=cyc(3,4)[1]; assert nine==9 and nine+4+5==18 and 18%10==C[4]
# variant
assert cyc(2,8)==[2,4,8,6]*2 and 4**3%4==0 and cyc(9,4)==[9,1,9,1] and 7**2%2==1
assert 2**(4**3)%10==6 and 9**(7**2)%10==9 and 6+9==15 and (2**(4**3)+9**(7**2))%10==5
print('ok: A, 0; variant 5')
