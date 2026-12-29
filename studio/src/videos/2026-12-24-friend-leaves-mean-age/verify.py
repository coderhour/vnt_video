"""Mean 11; one leaves -> 10; another instead -> 12; ages differ by 12: n = 7 (B). Variant 20, 18, 21, gap 24: 9."""
CH=[6,7,8,12,13]; IDX=1
def solve(m,lo,hi,gap):
    out=[]
    for n in range(2,300):
        a=m*n-lo*(n-1); b=m*n-hi*(n-1)      # the friend who left first, second
        if abs(a-b)==gap: out.append((n,a,b))
    return out
A=solve(11,10,12,12); assert A==[(7,17,5)] and CH[IDX]==7
n,a,b=A[0]; o=n-1
assert o==6 and (12-10)*o==a-b==12
# a real group exists: five other positive ages completing the total
rest=n*11-a-b; assert rest==55 and rest==5*11          # e.g. five 11-year-olds
g=[17,5]+[11]*5; assert sum(g)/7==11 and (sum(g)-17)/6==10 and (sum(g)-5)/6==12
# sol2
assert a==11+o and b==11-o and a-11==11-b==6 and 7*11==77 and 77-17==60==6*10 and 77-5==72==6*12
# traps
assert CH[0]==o and 2*CH[0]==12                          # six = the others (or gap = 2n)
assert CH[3]==a-b and CH[4]==(a-b)//(11-10)+1  # gap 12 at one year per person: twelve others, plus one
assert (CH[2]-1)*2==14!=12
assert 11-10==12-11==1
# variant
W=solve(20,18,21,24); assert W==[(9,36,12)] and 3*8==24
g=[36,12]+[(180-48)//7]*7; g[2]+=180-sum(g); assert sum(g)==180 and min(g)>0 and (180-36)/8==18 and (180-12)/8==21
# before the reveals the crowd (Composition.tsx Crowd) and the bars show 4 items, the last one fading: no choice, no 'others' count
assert 4 not in CH+[o,8,9]
print('OK',A,W)
