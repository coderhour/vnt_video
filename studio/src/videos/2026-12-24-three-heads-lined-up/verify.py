"""amc_practice_amc8_counting_template:c1-896: every spoken number, by brute force."""
from fractions import Fraction as F
from itertools import product, groupby
rows=lambda n:[''.join(r) for r in product('HT',repeat=n)]
longest=lambda r:max([len(list(g)) for c,g in groupby(r) if c=='H'],default=0)
nruns=lambda r,k:sum(c=='H' and len(list(g))>=k for c,g in groupby(r))
choices=[F(5,32),F(3,16),F(1,4),F(3,8),F(1,2)]
R=rows(5); G=[r for r in R if 'HHH' in r]
assert len(R)==32 and len(G)==8 and choices.index(F(8,32))==2
# asked
assert 'THHHT' in G and 'HHTHH' not in G and 'HHTHH'.count('H')==4
# solution 1: by start of the run (1-based)
start=lambda r,k:r.index('H'*k)+1
by=lambda rs,k:{s:[r for r in rs if start(r,k)==s] for s in sorted({start(r,k) for r in rs})}
b=by(G,3)
assert {s:len(v) for s,v in b.items()}=={1:4,2:2,3:2}
assert all(r[s-2]=='T' for s,v in b.items() if s>1 for r in v)
assert max(nruns(r,3) for r in G)==1 and max(nruns(r,3) for r in rows(6))==1 and 'HHHTHHH' in [r for r in rows(7) if nruns(r,3)==2]
# solution 2: by number of heads
assert {k:sum(r.count('H')==k for r in G) for k in range(6)}=={0:0,1:0,2:0,3:3,4:4,5:1}
four=[r for r in R if r.count('H')==4]
assert len(four)==5 and [r for r in four if r not in G]==['HHTHH']
assert sorted(r.index('H')+1 for r in G if r.count('H')==3)==[1,2,3]
# traps
over=[sum(r[s:s+3]=='HHH' for r in R) for s in range(3)]
assert over==[4,4,4] and F(sum(over),32)==choices[3] and sum('HHHHH'[s:s+3]=='HHH' for s in range(3))==3     # D
ex=[r for r in G if longest(r)==3]
assert F(len(ex),32)==choices[0] and sorted(longest(r) for r in G if r not in ex)==[4,4,5]                  # A
assert F(len(b[1])+len(b[2]),32)==F(6,32)==choices[1]                                                       # B
assert F(sum(r.count('H')>=3 for r in R),32)==choices[4]                                                    # E
# variant: 8 flips, five heads in a row
V=[r for r in rows(8) if 'HHHHH' in r]; v=by(V,5)
assert {s:len(x) for s,x in v.items()}=={1:8,2:4,3:4,4:4} and all(r[s-2]=='T' for s,x in v.items() if s>1 for r in x)
assert len(V)==20 and len(rows(8))==256 and F(20,256)==F(5,64)
print('OK 1/4 (C), variant 5/64')
