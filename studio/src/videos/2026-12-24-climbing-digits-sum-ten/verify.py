"""Verify 2026-12-24-climbing-digits-sum-ten (amc_practice_amc8_number_theory_template:c1-787)."""
from itertools import combinations
from collections import Counter
CH=[4,8,9,10,12]; CI=2
def climb(S):   # every climbing number: a subset of 0..9 in order; a leading 0 is not allowed
    return sorted(int(''.join(map(str,c))) for k in range(1,11) for c in combinations(range(10),k) if sum(c)==S and c[0]!=0)
A=climb(10); assert A==[19,28,37,46,127,136,145,235,1234] and len(A)==CH[CI]
# independent scan of plain numbers
def ok(n,S): s=str(n); return all(a<b for a,b in zip(s,s[1:])) and sum(map(int,s))==S
assert [n for n in range(1,100000) if ok(n,10)]==A
assert 1+2+3+4==10 and 1+2+3+4+5==15 and 3+4+5==12
assert Counter(len(str(n)) for n in A)=={2:4,3:4,4:1}
assert Counter(str(n)[0] for n in A)=={'1':5,'2':2,'3':1,'4':1}
assert [n for n in A if str(n)[0]=='1']==[19,127,136,145,1234] and [n for n in A if str(n)[0]=='2']==[28,235]
# asked: 118
assert sum(map(int,'118'))==10 and not ok(118,10) and ok(127,10)
# traps
assert sum(n<100 for n in A)==CH[0] and sum(n<1000 for n in A)==CH[1]
assert len([n for n in range(10,100) if n%10>=n//10 and sum(map(int,str(n)))==10])==5 and len(A)+1==CH[3] and CH[4]-len(A)==3
# variant
B=climb(11); assert B==[29,38,47,56,128,137,146,236,245,1235] and len(B)==10
assert [n for n in range(1,100000) if ok(n,11)]==B
# where the lists stop
assert [c for c in combinations(range(1,10),4) if sum(c)<=10]==[(1,2,3,4)]
assert min(sum(c) for c in combinations(range(1,10),5))==15 and min(sum(c) for c in combinations(range(3,10),3))==12
assert Counter(len(str(n)) for n in B)=={2:4,3:5,4:1}
print("ALL OK",A,B)
