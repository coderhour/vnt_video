"""Verify amc_practice_amc8_number_theory_template:c1-733: four-digit n, ones digit != 0, n - reverse(n) = 3087. Every spoken number too."""
from itertools import product
CHOICES = [48, 54, 60, 63, 70]; CORRECT_INDEX = 1
def sols(t, zero_ok=False): return [n for n in range(1000, 10000) if (zero_ok or n % 10) and n - int(str(n)[::-1]) == t]
dg = lambda n: tuple(map(int, str(n)))
A = sols(3087)
assert len(A) == 54 == CHOICES[CORRECT_INDEX]
assert all(a - d == 3 and b - c == 1 for a,b,c,d in map(dg, A))
for a,b,c,d in product(range(10), repeat=4):                                 # place value, and a <= d never gives thousands
    diff = (1000*a+100*b+10*c+d) - (1000*d+100*c+10*b+a)
    assert diff == 999*(a-d) + 90*(b-c)
    if a <= d: assert diff < 1000
assert int(str(1234)[::-1]) == 4321
# solution 1: ones column 10 + d - a = 7; tens column c - b - 1 ends in 8
assert {a-d for a in range(10) for d in range(10) if a > d and 10+d-a == 7} == {3}
tens = {(b,c) for b in range(10) for c in range(10) if (c-b-1) % 10 == 8}
assert {b-c for b,c in tens} == {1, -9} and [t for t in tens if t[0]-t[1] == -9] == [(0,9)]
assert all(10 + c - b - 1 == 8 for b,c in tens if b-c == 1)
assert 9 - 0 - 1 == 8 and 0 - 9 + 10 == 1 != 0                               # no borrow out of tens; hundreds leaves 1, needs 0
assert all(b - c - 1 == 0 for b,c in tens if b-c == 1)                       # hundreds column 0, then thousands a - d = 3
outer = [(d+3,d) for d in range(1,10) if d+3 <= 9]; inner = [(c+1,c) for c in range(10) if c+1 <= 9]
assert outer[0] == (4,1) and outer[1] == (5,2) and outer[-1] == (9,6) and len(outer) == 6
assert inner[0] == (1,0) and inner[-1] == (9,8) and len(inner) == 9 and 6*9 == 54
# solution 2
assert 1000-1 == 999 and 100-10 == 90 and 3*999 == 2997 and 2997+90 == 3087
assert 2*999 + 9*90 == 2808 < 3087 and 4*999 - 9*90 == 3186 > 3087
assert [(x,y) for x in range(-9,10) for y in range(-9,10) if 999*x+90*y == 3087] == [(3,1)]
assert len([a for a in range(1,10) for d in range(1,10) if a-d == 3]) * len([b for b in range(10) for c in range(10) if b-c == 1]) == 54   # line 7
# traps
Z = sols(3087, True); assert len(Z) == 63 == 7*9 == CHOICES[3] and {dg(n)[0] for n in Z if n % 10 == 0} == {3}
assert len([n for n in A if dg(n)[1:3] != (1,0)]) == 48 == 6*8 == CHOICES[0]
assert 4101 - 1014 == 3087 and 4101 in A
assert 6*10 == 60 == CHOICES[2] and 9 + 1 == 10 and 7*10 == 70 == CHOICES[4]
# variant 5175
V = sols(5175); assert len(V) == 32 and all(a-d == 5 and b-c == 2 for a,b,c,d in map(dg, V))
assert 5*999 == 4995 and 5175-4995 == 180 == 2*90
vo = [(d+5,d) for d in range(1,5)]; vi = [(c+2,c) for c in range(8)]
assert vo[0] == (6,1) and vo[-1] == (9,4) and len(vo) == 4 and vi[0] == (2,0) and vi[-1] == (9,7) and len(vi) == 8 and 4*8 == 32
assert {(dg(n)[0],dg(n)[3]) for n in V} == set(vo) and {dg(n)[1:3] for n in V} == set(vi)
print('OK: answer 54 (B), variant 32')
