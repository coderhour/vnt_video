"""Whole numbers < 500 with digit sum 5: 20 (C). Variant < 600, digit sum 7: 33."""
from itertools import combinations
CH=[15,19,20,21,28]; IDX=2
ds=lambda n:sum(map(int,str(n)))
L=[n for n in range(500) if ds(n)==5]; assert len(L)==CH[IDX]==20 and 41 in L and 203 in L
rows=[[n for n in L if n//100==h] for h in range(5)]
assert rows[0]==[5,14,23,32,41,50] and [len(r) for r in rows]==[6,5,4,3,2]
assert [n//10%10 for n in rows[1]]==[0,1,2,3,4] and rows[4]==[401,410]
# jars
def jars(s): # dividers -> triples
    out=set()
    for a,b in combinations(range(s+2),2): out.add((a,b-a-1,s+1-b))
    return out
J=jars(5); assert len(J)==7*6//2==21 and all(sum(t)==5 and max(t)<10 for t in J)
nums=sorted(100*a+10*b+c for a,b,c in J); assert [n for n in nums if n>=500]==[500] and [n for n in nums if n<500]==L
# traps
assert len(nums)==CH[3]
assert len([n for n in L if n!=5])==CH[1]
assert len([n for n in range(100,1000) if ds(n)==5 and n<=500])==CH[0]==len([n for n in range(100,1000) if ds(n)==5])
assert len(list(combinations(range(5+3),2)))==CH[4]
# variant
W=[n for n in range(600) if ds(n)==7]; N=[100*a+10*b+c for a,b,c in jars(7)]
assert len(W)==33 and len(N)==36==9*8//2 and sorted(n for n in N if n>=600)==[601,610,700] and all(max(t)<10 for t in jars(7))
print('OK',len(L),len(W))
