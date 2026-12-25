"""Bank mixed c1-347: Wednesday + 10^10 days; choices Thu Fri Sat Sun Mon; index 3."""
import datetime
W=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
C=['Thursday','Friday','Saturday','Sunday','Monday']
def day(start,n): return W[(W.index(start)+n)%7]
d=datetime.date(2026,12,23)                       # a real Wednesday: check day() against the calendar
assert all(day('Wednesday',n)==(d+datetime.timedelta(n)).strftime('%A') for n in (0,1,4,7,10,100,1000,10**4,10**5,10**6))
ans=day('Wednesday',10**10); assert ans==C[3]=='Sunday'
assert 10**10==10_000_000_000 and 27<10**10/365.2425/1e6<28
L=[10**k%7 for k in range(1,7)]; assert L==[3,2,6,4,5,1]
assert [divmod(10*r,7) for r in L]==[(4,2),(2,6),(8,4),(5,5),(7,1),(1,3)]   # weeks and days as spoken
assert divmod(10,7)==(1,3) and divmod(10,6)==(1,4) and L[3]==4
assert [day('Wednesday',k) for k in range(1,5)]==['Thursday','Friday','Saturday','Sunday']
assert 10**10==100000*100000 and 100000==99995+5 and 99995==7*14285 and divmod(25,7)==(3,4)
# traps
assert day('Wednesday',4-1)==C[2]                 # Wednesday called day one: day four is Saturday
assert day('Wednesday',L[4])==C[4] and L[4]==5    # one step too far
assert day('Wednesday',100)==C[1] and 100%7==2
assert day('Wednesday',10**6)==C[0] and L[5]==1
# variant
assert 15==12+3 and L[2]==6 and day('Tuesday',10**15)=='Monday'==day('Tuesday',-1)
print('ok: D, Sunday; variant Monday')
