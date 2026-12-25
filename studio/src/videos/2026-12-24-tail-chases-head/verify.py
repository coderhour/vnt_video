"""amc_practice_amc8_counting_template:c1-910: every spoken number, by brute force."""
from fractions import Fraction as F
from itertools import product
rows=lambda n:[''.join(r) for r in product('HT',repeat=n)]
choices=[F(7,64),F(3,4),F(13,16),F(7,8),F(57,64)]
R=rows(6); G=[r for r in R if 'HT' in r]; N=[r for r in R if 'HT' not in r]
assert len(R)==64 and len(G)==57 and choices.index(F(57,64))==4
ex='THTTHH'; assert ex in G and [i+1 for i in range(5) if ex[i:i+2]=='HT']==[2]   # flips two and three
assert len(range(5))==5 and max(r.count('HT') for r in R)==3                      # five places, several at once
# solution 1
assert sorted(N)==sorted('T'*(6-k)+'H'*k for k in range(7)) and len(N)==7
assert sorted(r.index('H')+1 for r in N if 'H' in r)==[1,2,3,4,5,6] and [r for r in N if 'H' not in r]==['TTTTTT']
assert 64-7==57
# solution 2
for k in range(7):
    g=[r for r in R if r.count('H')==k]; assert sum('HT' not in r for r in g)==1
    if k==2: assert len(g)==6*5//2==15 and sum("HT" in r for r in g)==14

# traps
assert F(len(N),64)==choices[0]                                                   # A (bank note)
assert F(64-(len(N)+1),64)==F(56,64)==choices[3]                                  # D (bank note: eight patterns)
n5=[r for r in rows(5) if 'HT' not in r]; assert len(n5)==6 and F(32-6,32)==choices[2]   # C
assert F(sum(r[:2]!='HT' for r in R),64)==choices[1]                              # B
# variant: 7 flips, TH somewhere
V=[r for r in rows(7) if 'TH' in r]; M=[r for r in rows(7) if 'TH' not in r]
assert sorted(M)==sorted('H'*(7-k)+'T'*k for k in range(8)) and len(M)==8 and sorted(r.index('T')+1 for r in M if 'T' in r)==list(range(1,8))
assert len(rows(7))==128 and len(V)==120 and (120//8,128//8)==(15,16)
print('OK 57/64 (E), variant 15/16')
