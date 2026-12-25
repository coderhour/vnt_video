import json
def bank(f,i): return next(q for q in json.load(open(f'/home/brad/code/vnt/priv/quiz_banks/{f}.json'))['questions'] if q['id']==i)
def vals(q): return [int(c.strip('\\() ')) for c in q['choices']]

q=bank('amc_practice_amc8_number_theory_template','c1-188'); ch=vals(q)
def tau(n):
    c=0; d=1
    while d*d<=n:
        if n%d==0: c+=1 if d*d==n else 2
        d+=1
    return c
def find(t,m):
    s=[(a,b) for a in range(2,25) for b in range(1,a) if (a+1)*(b+1)==t]   # a+1 <= t <= 21, so the range is complete
    assert len(s)==1; a,b=s[0]; n=2**a*3**b
    assert tau(n)==t
    return a,b,n,tau(m*n)
a,b,n,ans=find(21,6)
assert (a,b,ans)==(6,2,32) and ans==ch[q['correct_index']] and q['correct_index']==3 and ch==[21,24,28,32,35]
assert 6*n==2**7*3**3 and (7+1)*(3+1)==32
assert [d for d in range(1,13) if 12%d==0]==[1,2,3,4,6,12]==sorted(x*y for x in(1,2,4) for y in(1,3))
assert [(x,21//x) for x in range(1,22) if 21%x==0 and x*x>=21]==[(7,3),(21,1)]
assert tau(2**2*3**6)==21 and tau(6*2**2*3**6)==32                       # swapped powers
assert [tau(n),tau(2*n),tau(3*n)]==[21,8*3,7*4]==ch[:3] and tau(9*n)==7*5==ch[4]
a,b,n,v=find(15,18)
assert (a,b,v)==(4,2,30) and 18*n==2**5*3**4 and [(x,15//x) for x in range(1,16) if 15%x==0 and x*x>=15]==[(5,3),(15,1)]
print('OK 32, variant 30')
