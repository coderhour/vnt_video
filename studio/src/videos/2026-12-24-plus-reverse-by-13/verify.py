"""c1-724: two-digit numbers with number + reverse a multiple of 13. Run: python3 verify.py"""
CH=[4,5,6,7,8]; CI=2
rev=lambda n:int(str(n)[::-1]); T=lambda n:n//10+n%10; R=range(10,100)
N=[n for n in R if (n+rev(n))%13==0]
assert N==[49,58,67,76,85,94] and len(N)==CH[CI]
assert rev(45)==54 and 45+54==99==11*9 and 7*13==91 and 8*13==104 and 45 not in N
assert all(n+rev(n)==11*T(n) for n in R)
assert max(map(T,R))==18 and [t for t in range(1,19) if t%13==0]==[13]
assert all(T(n)==13 for n in N) and 13-3==10 and min(n//10 for n in N)==4
# solution 2
assert 11*13==143 and max(n+rev(n) for n in R)==198 and [s for s in range(1,199) if s%143==0]==[143]
assert {T(n) for n in R if T(n)%10==3}=={3,13} and all(n+rev(n)==33 for n in R if T(n)==3)
assert sorted(n%10 for n in N)==[4,5,6,7,8,9]
# traps
assert [n for n in N if n not in (N[0],N[-1])].__len__()==CH[0] and (N[0],N[-1])==(49,94)
assert 9-4==CH[1]
m=[n for n in R if n%13==0]; assert len(m)==CH[3] and 26 in m and 26+62==88 and 88%13
e=[n for n in R if T(n)==11]; assert len(e)==CH[4] and (e[0],e[-1])==(29,92)
# variant: 7
V=[n for n in R if (n+rev(n))%7==0]
v7=[n for n in V if T(n)==7]; v14=[n for n in V if T(n)==14]
assert v7==[16,25,34,43,52,61,70] and [n//10 for n in v14]==[5,6,7,8,9] and len(V)==12==7+5
assert rev(70)==7 and 70+7==77 and 77%7==0 and [t for t in range(1,19) if t%7==0]==[7,14]
print('answer 6 (C), variant 12')
