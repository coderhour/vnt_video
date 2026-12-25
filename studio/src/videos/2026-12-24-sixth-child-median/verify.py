"""Verify amc_practice_amc8_mixed_template:c1-248 (sixth child joins, mean +2)."""
from fractions import Fraction as F
from statistics import median, mean
H=dict(Ava=140,Ben=152,Cara=145,Dan=158,Eva=150); CH=[0,1,2,3,11]; IDX=1
md=lambda l: median(map(F,l)); mn=lambda l: F(sum(l),len(l))
def solve(l,up):
    xs=[x for x in range(1,1000) if mn(l+[x])-mn(l)==up]; assert len(xs)==1
    return xs[0], md(l+[xs[0]])-md(l)
h=list(H.values()); x,ans=solve(h,2)
assert (x,ans)==(161,1) and CH[IDX]==ans and CH.count(ans)==1
# solution 1 as spoken
assert sum(h)==745 and mn(h)==149 and 149+2==151 and 6*151==906 and 906-745==x
s=sorted(H,key=H.get); assert [H[k] for k in s]==[140,145,150,152,158] and s[2]=='Eva' and s[3]=='Ben'
assert x>max(h) and sorted(h+[x])[2:4]==[H['Eva'],H['Ben']] and md(h)==150 and md(h+[x])==151
# solution 2: ten short; any new child taller than Ben moves the median by 1
assert sum(151-v for v in h)==5*2==10 and 151+10==x
assert all(md(h+[t])-md(h)==1 for t in range(H['Ben']+1,400))
# traps
assert mn(h+[x])-mn(h)==CH[2] and x-md(h)==CH[4]==11 and md(h)+CH[3]==153>H['Ben']
assert max(md(h+[t]) for t in range(1,400))<152
# variant
p=[16,8,19,10,12]; y,v=solve(p,1)
assert (y,v)==(19,2) and sum(p)==65 and mn(p)==13 and 6*14==84 and 84-65==y
assert sorted(p+[y])==[8,10,12,16,19,19] and md(p)==12 and md(p+[y])==14 and v>1
print('OK',ans,v)
