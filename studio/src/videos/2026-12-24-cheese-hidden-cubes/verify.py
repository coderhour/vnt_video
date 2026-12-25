"""Verify amc_practice_amc8_number_theory_template:c1-323 (24 x 40 x 56 block, hidden cubes)."""
from itertools import product
CH=[8,15,35,90,105]; IDX=1
def cut(D):
    e=max(k for k in range(1,min(D)+1) if all(x%k==0 for x in D)); n=[x//e for x in D]
    cubes=list(product(*map(range,n)))
    inside=[c for c in cubes if all(0<c[i]<n[i]-1 for i in range(3))]
    return e,n,cubes,inside
e,n,C,I=cut((24,40,56))
assert e==8 and n==[3,5,7] and len(I)==15==CH[IDX]
assert [k for k in range(1,25) if 24%k==0 and 40%k==0]==[1,2,4,8] and 56%8==0
assert [m-2 for m in n]==[1,3,5] and 1*3*5==15
# solution 2: layers
mid=[c for c in C if c[0]==1]; ring=[c for c in mid if c not in I]
assert all(c[0]==1 for c in I) and len(mid)==5*7==35 and len(ring)==20==2*7+2*3 and 35-20==15
assert sum(c[1] in (0,4) for c in ring)==14 and sum(c[1] not in (0,4) for c in ring)==6
# traps
assert CH[0]==e and max(n[1]*n[2],n[0]*n[1],n[0]*n[2])==CH[2] and len(C)==CH[4]==105 and len(C)-len(I)==CH[3]==90
assert [m-1 for m in n]==[2,4,6] and 2*4*6==48>15
# variant
e,n,C,I=cut((36,45,54)); assert e==9==45-36 and n==[4,5,6] and [m-2 for m in n]==[2,3,4] and len(I)==24
# off-scale figures: the drawn block (px) is not in the true 3:5:7 shape
fig=(300,400,480); assert all(fig[i]*7!=fig[2]*k for i,k in ((0,3),(1,5)))
print('OK',15,24)
