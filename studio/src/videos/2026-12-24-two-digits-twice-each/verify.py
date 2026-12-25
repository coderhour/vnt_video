"""c1-119: four-digit numbers using two different digits, each exactly twice. Run: python3 verify.py"""
from itertools import permutations, combinations
from collections import Counter
CH=[216,243,270,324,378]; CI=1
ok=lambda s:sorted(Counter(s).values())==[2,2]
allp=[f'{n:04d}' for n in range(10000) if ok(f'{n:04d}')]
N=[s for s in allp if s[0]!='0']
assert len(N)==CH[CI]==243
for s in ('3553','3355','5335','5005'): assert s in N
assert '3335' not in N and Counter('3335')==Counter({'3':3,'5':1})
# solution 1
pairs=list(combinations('123456789',2)); assert 9*8==72 and len(pairs)==36==72//2
orders=set(permutations('3355')); assert len(orders)==6==4*3//2
nz=[s for s in N if '0' not in s]; assert len(nz)==216==36*6
z=[s for s in N if '0' in s]; assert len(z)==27==9*3
assert {s for s in z if '5' in s}=={'5500','5050','5005'}
# solution 2: first digit, twin place, other digit (every number exactly once)
built=[]
for f in '123456789':
    for t in (1,2,3):
        for o in '0123456789':
            if o!=f:
                a=[o]*4; a[0]=a[t]=f; built.append(''.join(a))
assert sorted(built)==sorted(N) and len(built)==9*3*9
# traps
assert len(nz)==CH[0]
assert len(allp)==CH[2]==270==216+9*6
z5=[s for s in allp if set(s)=={'0','5'}]; assert len(z5)==6 and sum(s[0]=='0' for s in z5)==3 and '0550' in z5 and int('0550')==550
assert 9*4*9==CH[3]
assert CH[4]>len(allp)
# variant: both digits even
ev=[s for s in N if all(int(c)%2==0 for c in s)]
assert len(ev)==48==4*3*4 and '2882' in ev and len('02468')==5
for s in ('8228','6611'): assert s in N   # title
print('answer 243 (B), variant 48')
