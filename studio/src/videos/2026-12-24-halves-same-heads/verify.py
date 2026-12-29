"""amc_practice_amc8_counting_template:c1-894: every spoken number, by brute force."""
from fractions import Fraction as F
from itertools import product
rows=lambda n:[''.join(r) for r in product('HT',repeat=n)]
ways=lambda n:[sum(r.count('H')==k for r in rows(n)) for k in range(n+1)]
choices=[F(1,8),F(1,4),F(5,16),F(3,8),F(1,2)]
R=rows(6); same=lambda r:r[:3].count('H')==r[3:].count('H')
M=[r for r in R if same(r)]
assert len(R)==64 and len(M)==20 and choices.index(F(len(M),64))==2
# asked: the sample row
ex='HTT'+'TTH'; assert same(ex) and ex[:3].count('H')==1 and ex[:3]!=ex[3:]
# solution 1
w=ways(3); assert w==[1,3,3,1] and sum(w)==8
assert [sum(r[:3].count('H')==k for r in M) for k in range(4)]==[1,9,9,1]==[x*x for x in w]
assert (20//4,64//4)==(5,16)
# solution 2: turn the last three over; match <=> 3 heads in all
turn=lambda r:r[:3]+r[3:].translate(str.maketrans('HT','TH'))
assert all(same(r)==(turn(r).count('H')==3) for r in R)
assert all(turn(r)[3:].count('H')==3-r[3:].count('H') for r in R)
assert len({turn(r) for r in R})==64 and all(turn(turn(r))==r for r in R)   # turning back gives the old row
assert 6*5*4==120 and 120//6==20==ways(6)[3]
# longer halves (5 and 5): turn the last five over, match <=> 5 heads in all
assert all((r[:5].count('H')==r[5:].count('H'))==(r[:5].count('H')+r[5:].count('T')==5) for r in rows(10))
# traps
assert F(1,len(w))==choices[1] and w[1]==3 and w[0]==1                    # B: four cases equally likely
assert F(sum(r[:3]==r[3:] for r in R),64)==choices[0]                    # A: exact copy
assert F(sum(r[:3].count('H')==1 for r in R),64)==choices[3]             # D
assert choices[4]==F(1,2) and 64-len(M)==44                               # E
# variant: 7 flips, first two against last five
V=[r for r in rows(7) if r[:2].count('H')==r[2:].count('H')]
assert ways(2)==[1,2,1] and ways(5)[:3]==[1,5,5*4//2]==[1,5,10]
assert [sum(r[:2].count('H')==k for r in V) for k in range(3)]==[1,10,10]
assert len(V)==21 and len(rows(7))==128 and F(21,128).denominator==128
print('OK 5/16 (C), variant 21/128')
