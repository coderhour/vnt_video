"""amc_practice_amc8_mixed_template:c1-526: every spoken number, by brute force."""
from fractions import Fraction as F
from itertools import product
rows=lambda n:[''.join(r) for r in product('HT',repeat=n)]
good=lambda n,k=2:[r for r in rows(n) if 'H'*k not in r]
choices=[F(5,16),F(11,32),F(3,8),F(13,32),F(1,2)]
G=good(5); assert len(rows(5))==32 and len(G)==13 and choices.index(F(13,32))==3
# solution 1
c=[len(good(n)) for n in range(1,6)]; assert c==[2,3,5,8,13]
assert [r for r in rows(2) if r not in good(2)]==['HH'] and len(rows(3))==8 and len([r for r in rows(3) if 'HH' in r])==3
for n in range(3,6):
    assert sorted(good(n))==sorted([r+'T' for r in good(n-1)]+[r+'TH' for r in good(n-2)])
# solution 2: k heads in the gaps of 5-k tails
assert [sum(r.count('H')==k for r in G) for k in range(6)]==[1,5,4*3//2,1,0,0]==[1,5,6,1,0,0]
assert all((5-k)+1>=k for k in range(4)) and [(5-k,5-k+1) for k in (1,2,3,4)]==[(4,5),(3,4),(2,3),(1,2)]
# traps
assert F(12,32)==choices[2] and 'TTTTT' in G                                          # C (bank note)
g4=good(4); assert len(g4)*2==16 and F(16,32)==choices[4] and sum(r[-1]=='H' for r in g4)==3 and 16-3==13   # E
ring=[r for r in G if not (r[0]==r[-1]=='H')]; assert sorted(set(G)-set(ring))==['HTHTH','HTTTH']; assert F(len(ring),32)==choices[1] and 'HTTTH' in G            # B
assert F(sum(r.count('H')==2 for r in rows(5)),32)==choices[0]                       # A
# variant: 6 flips, never HHH
v=[len(good(n,3)) for n in range(1,7)]; assert v==[2,4,7,13,24,44]
for n in range(4,7): assert sorted(good(n,3))==sorted([r+'T' for r in good(n-1,3)]+[r+'TH' for r in good(n-2,3)]+[r+'THH' for r in good(n-3,3)])
assert len(rows(6))==64 and (44//4,64//4)==(11,16)
# the flip lists typed or built in Composition.tsx
src=open(__file__.replace('verify.py','Composition.tsx')).read()
import re
lit=lambda name:re.findall('[HT]+',re.search(r'\b'+name+r' = \[(.*?)\]',src).group(1).replace("'",' '))
assert sorted(lit('L3A')+lit('L3B'))==sorted(rows(3)) and sorted(lit('badSet'))==sorted(set(rows(3))-set(good(3)))
assert sorted(lit('G_T')+lit('G_H'))==sorted(good(3)) and all(r[-1]=='T' for r in lit('G_T')) and all(r[-2:]=='TH' for r in lit('G_H'))
assert "{['HH', 'HT', 'TH', 'TT'].map" in src and sorted(['HH','HT','TH','TT'])==sorted(rows(2))
assert "{['HTTH', 'THTH', 'TTTH'].map" in src and sorted(['HTTH','THTH','TTTH'])==sorted(r for r in g4 if r[-1]=='H')
assert len(set(G))==13 and sum(r.count('H')==2 for r in rows(5))==5*4//2==10
print('OK 13/32 (D), variant 11/16')
