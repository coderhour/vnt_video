"""c1-304: four-digit numbers, four different digits, divisible by 25. Run: python3 verify.py"""
CH=[147,150,154,168,196]; CI=2
dist=lambda s:len(set(s))==len(s)
N=[str(n) for n in range(1000,10000) if n%25==0 and dist(str(n))]
assert len(N)==CH[CI]==154
assert 1325==25*53 and '1325' in N and 1225%25==0 and '1225' not in N and '1225'.count('2')==2
assert 4*25==100 and sorted({f'{n%100:02d}' for n in range(1000,10000,25)})==['00','25','50','75']
E={e:[s for s in N if s.endswith(e)] for e in ('00','25','50','75')}
assert {e:len(v) for e,v in E.items()}=={'00':0,'25':49,'50':56,'75':49}
for e,f1,f2 in (('50',8,7),('25',7,7),('75',7,7)):
    firsts={s[0] for s in E[e]}; assert len(firsts)==f1 and len(set('0123456789')-set(e))==8
    assert all(len({s[1] for s in E[e] if s[0]==d})==f2 for d in firsts)
# solution 2
L=[f'{n:04d}' for n in range(0,10000,25) if dist(f'{n:04d}')]
assert len(L)==168==3*56 and all(sum(s.endswith(e) for s in L)==56 for e in ('25','50','75'))
F=[s for s in L if s[0]=='0']
assert '0125' in F and int('0125')==125
assert [sum(s.endswith(e) for s in F) for e in ('25','75','50')]==[7,7,0] and 168-14==154
# traps
assert 3*49==CH[0] and 3*50==CH[1] and len(L)==CH[3] and 4*49==CH[4]
# variant: five digits
V=[str(n) for n in range(10000,100000,25) if dist(str(n))]
c=[sum(s.endswith(e) for s in V) for e in ('50','25','75')]
assert c==[8*7*6,7*7*6,7*7*6]==[336,294,294] and len(V)==924==sum(c)
print('answer 154 (C), variant 924')
