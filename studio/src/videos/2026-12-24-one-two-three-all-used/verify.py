"""amc_practice_amc8_counting_template:c1-130. Digits 1-3, five spots, all used: 150 (C, index 2). Variant 7-9, four spots: 36."""
from itertools import product
from collections import Counter
CH=[93,147,150,153,243]
def run(D,n):
    A=list(product(D,repeat=n)); good=[p for p in A if set(p)==set(D)]
    groups={d:[p for p in A if d not in p] for d in D}
    return A,good,groups
A,good,G=run((1,2,3),5)
assert len(good)==150==CH[2]
assert (1,2,3,3,1) in good and (1,1,2,2,1) in G[3] and sum((1,1,2,2,1) in g for g in G.values())==1
# solution 1
assert len(A)==3**5==243 and all(len(g)==2**5==32 for g in G.values())
s=sum(map(len,G.values())); assert s==96 and 243-s==147
twice=[p for p in A if sum(p in g for g in G.values())==2]
assert sorted(twice)==[(d,)*5 for d in (1,2,3)] and max(sum(p in g for g in G.values()) for p in A)==2
assert 147+len(twice)==150
# solution 2
assert {tuple(sorted((1+(a==1)+(b==1),1+(a==2)+(b==2),1+(a==3)+(b==3)))) for a in (1,2,3) for b in (1,2,3)}=={(1,1,3),(1,2,2)}  # who fills the 2 extra spots
shape=lambda p:tuple(sorted(Counter(p).values()))
S=Counter(map(shape,good)); assert S=={(1,1,3):60,(1,2,2):90}
assert shape((1,1,1,2,3))==(1,1,3) and shape((1,1,2,2,3))==(1,2,2)
tri=[p for p in good if shape(p)==(1,1,3) and p.count(1)==3]; assert len(tri)==5*4==20
one=[p for p in good if shape(p)==(1,2,2) and p.count(3)==1 and p[0]==3]; assert len(one)==4*3//2==6
assert 3*20==60 and 3*5*6==90 and 60+90==150
# traps
miss=[p for p in A if set(p)!={1,2,3}]
assert len(miss)==96-3==CH[0]; assert 243-96==CH[1]; assert 243-96+6==CH[3]; assert len(A)==CH[4]
# variant
A,good,G=run((7,8,9),4)
assert len(A)==81 and all(len(g)==16 for g in G.values()) and 3*16==48 and 81-48==33
assert sum(all(x==p[0] for x in p) for p in A)==3 and 33+3==36==len(good)
print('ok')
