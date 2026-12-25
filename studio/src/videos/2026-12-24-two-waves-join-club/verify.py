import json
def bank(f,i): return next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'))['questions'] if q['id']==i)
def vals(q): return [int(c.strip('\\() ')) for c in q['choices']]

from fractions import Fraction as F
q=bank('amc_practice_amc8_arithmetic_template','c1-345'); ch=vals(q)
def solve(r0,j,r1,r2,N=400):
    out=[]
    for k in range(1,N):
        b,g=r0[0]*k,r0[1]*k
        if F(b+j,g+j)!=F(*r1): continue
        out+=[(b,g,m) for m in range(1,N) if F(b+j+m,g+j+m)==F(*r2)]
    return out
s=solve((3,5),4,(2,3),(3,4)); assert s==[(12,20,8)]              # both equations are linear: one solution
b,g,m=s[0]
assert 2*m==16==ch[q['correct_index']] and q['correct_index']==2 and ch==[8,12,16,20,24]
# gap solution: parts 3:5 -> 4:6 -> 6:8, all gaps 2, part = 4 kids
P=[(3,5),(4,6),(6,8)]; H=[(b,g),(b+4,g+4),(b+4+m,g+4+m)]
assert all(y-x==2 for x,y in P) and all((4*x,4*y)==h for (x,y),h in zip(P,H))
assert F(4,6)==F(2,3) and F(6,8)==F(3,4) and len({y-x for x,y in H})==1
# equation solution
k=4; assert 9*k+12==10*k+8 and 3*(3*k+4)==9*k+12 and 2*(5*k+4)==10*k+8
assert H[1]==(16,24) and 4*16==64 and 3*24==72 and 64+4*m==72+3*m and H[2]==(24,32)==(3*8,4*8)
# traps
assert ch[0]==m and ch[1]==b and ch[3]==g and ch[4]==H[1][1]
v=solve((1,3),5,(1,2),(5,7)); assert v==[(5,15,15)] and 2*v[0][2]==30
assert 3-1==7-5==4-2==2 and (5-2)*5==15
print('OK 16, variant 30')
