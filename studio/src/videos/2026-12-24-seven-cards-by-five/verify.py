"""c1-250: seven-digit numbers from cards 0,0,2,2,2,5,5 divisible by 5, no leading 0. Run: python3 verify.py"""
from itertools import permutations
CH=[50,60,90,100,120]; CI=2
A=set(permutations('0022255')); B=[s for s in A if s[-1] in '05']
assert all((int(''.join(s))%5==0)==(s[-1] in '05') for s in A)
N=[s for s in B if s[0]!='0']; assert len(N)==CH[CI]==90
z=[s for s in N if s[-1]=='0']; f=[s for s in N if s[-1]=='5']
assert len(z)==50 and len(f)==40
# case 1: other zero has 5 places, fives 10 ways for each
zp={s[:6].index('0') for s in z}; assert zp=={1,2,3,4,5} and 5*4//2==10
assert all(sum(s[:6].index('0')==p for s in z)==10 for p in zp)
# case 2: zeros 10 ways, the other five 4 places each (first place allowed)
zz={tuple(i for i,c in enumerate(s) if c=='0') for s in f}; assert len(zz)==10
assert all(sum(tuple(i for i,c in enumerate(s) if c=='0')==q for s in f)==4 for q in zz) and any(s[0]=='5' for s in f)
# solution 2
bz=[s for s in B if s[-1]=='0']; bf=[s for s in B if s[-1]=='5']
assert len(bz)==len(bf)==60==6*10 and len(B)==120
kz=[s for s in bz if s[0]=='0']; kf=[s for s in bf if s[0]=='0']
assert len(kz)==10==5*4//2 and len(kf)==20==5*4 and 120-30==90
assert all(sorted(s[1:6])==list('22255') for s in kz) and all(sorted(s[1:6])==list('02225') for s in kf)
# traps
assert len(z)==CH[0] and len(bz)==CH[1] and len(bz)-len(z)==10 and 2*len(z)==CH[3] and len(B)==CH[4]
# variant
V=[s for s in set(permutations('003355')) if s[0]!='0' and s[-1] in '05']
v0=[s for s in V if s[-1]=='0']; v5=[s for s in V if s[-1]=='5']
assert len({s[:5].index('0') for s in v0})==4 and 4*3//2==6 and len(v0)==24==4*6
assert len({tuple(i for i,c in enumerate(s) if c=='0') for s in v5})==6 and len(v5)==18==6*3 and len(V)==42
print('answer 90 (C), variant 42')
