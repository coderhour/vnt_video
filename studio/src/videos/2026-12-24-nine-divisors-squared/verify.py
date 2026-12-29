"""Verify amc_practice_amc8_number_theory_template:c1-175 (n has 9 divisors, 2 primes; divisors of n^2)."""
from sympy import factorint, divisor_count as d, divisors
CH=[18,25,27,36,81]; IDX=1
def hits(k,N=20000): return [n for n in range(2,N) if len(factorint(n))==2 and d(n)==k]
H=hits(9); assert {d(n*n) for n in H}=={25} and CH[IDX]==25
assert all(sorted(factorint(n).values())==[2,2] for n in H) and H[0]==36==2**2*3**2
exps=lambda k:{tuple(sorted((a,b))) for a in range(1,40) for b in range(1,40) if (a+1)*(b+1)==k}
assert exps(9)=={(2,2)} and [(a,9//a) for a in range(1,4) if 9%a==0]==[(1,9),(3,3)]
assert d(2**8)==9 and len(factorint(2**8))==1          # 1 x 9 = a prime is missing
assert divisors(12)==[1,2,3,4,6,12] and factorint(12)=={2:2,3:1} and 3*2==6
assert (2*2+1)**2==5*5==25
# solution 2, the pairing
assert 36**2==1296 and factorint(1296)=={2:4,3:4}
lo=[x for x in divisors(1296) if x<36]; hi=[x for x in divisors(1296) if x>36]
assert lo==[1,2,3,4,6,8,9]+[12,16,18,24,27] and len(lo)==12==len(hi) and 12+12+1==25
assert 4*324==27*48==1296
assert sorted(1296//x for x in lo)==hi and 32==2**5 and 1296%32!=0
# 32 is the only number below 36 built from 2s and 3s that is missing from the list
assert [x for x in range(2,36) if set(factorint(x))<={2,3} and x not in lo]==[32]
# traps
assert [9*2,9*9,9*3,H[0]]==[18,81,27,36]
assert all(d(m*m)%2==1 for m in range(1,2000))
# variant: 14 divisors
W=hits(14); assert {d(n*n) for n in W}=={39} and exps(14)=={(1,6)} and 14==2*7==1*14
assert (2*1,2*6)==(2,12) and (2+1,12+1)==(3,13) and 3*13==39 and W[0]==192
print('OK',25,39,H[:4],W[:3])
# sol2 number line: both example pairs are real divisor pairs of 36^2, mirrored about 36
assert all(x in divisors(1296) and 1296//x in divisors(1296) for x in (4, 27)) and 4*324==27*48==1296 and 36*36==1296
import math
assert abs(math.log(324/36)-math.log(36/4))<1e-12 and abs(math.log(48/36)-math.log(36/27))<1e-12
