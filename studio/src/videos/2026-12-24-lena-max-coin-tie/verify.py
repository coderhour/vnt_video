"""amc_practice_amc8_counting_template:c1-917: every spoken number, by brute force."""
from fractions import Fraction as F
from itertools import product, combinations
rows=lambda n:[''.join(r) for r in product('HT',repeat=n)]
ways=lambda n:[sum(r.count('H')==k for r in rows(n)) for k in range(n+1)]
choices=[F(35,256),F(1,5),F(1,4),F(35,128),F(3,8)]
P=list(product(rows(4),repeat=2)); h=lambda r:r.count('H')
T=[(l,m) for l,m in P if h(l)==h(m)]
assert len(P)==256 and len(T)==70 and choices.index(F(len(T),256))==3
# solution 1
w=ways(4); assert w==[1,4,4*3//2,4,1]==[1,4,6,4,1] and sum(w)==16
assert [sum(h(l)==k for l,_ in T) for k in range(5)]==[1,16,36,16,1]==[x*x for x in w]
assert (70//2,256//2)==(35,128)
# solution 2: Lena's heads + Max's tails = 4 <=> tie; picks of 4 coins <-> ties, one to one
assert all((h(l)==h(m))==(h(l)+m.count('T')==4) for l,m in P)
made={(''.join('H' if i in p else 'T' for i in range(4)),''.join('T' if i in p else 'H' for i in range(4,8))) for p in combinations(range(8),4)}
assert made==set(T)
assert 8*7*6*5==1680 and 4*3*2==24 and 1680//24==70
# traps
assert F(1,len(w))==choices[1] and (w[2],w[0])==(6,1)             # B
assert F(70,512)==choices[0] and 2**9==512                         # A (bank note)
assert F(w[2],16)==choices[4]                                      # E
assert F(64,256)==choices[2]                                       # C: no slip claimed
# variant: three coins each, Lena exactly one more
V=[(l,m) for l,m in product(rows(3),repeat=2) if h(l)==h(m)+1]
assert ways(3)==[1,3,3,1] and [sum(h(m)==k for _,m in V) for k in range(3)]==[3,9,3]
assert max(h(l) for l,_ in V)==3 and {h(m) for _,m in V}=={0,1,2}      # three cases, the last with Lena on all three
assert len(V)==15 and 2**6==64 and F(15,64).denominator==64
print('OK 35/128 (D), variant 15/64')
