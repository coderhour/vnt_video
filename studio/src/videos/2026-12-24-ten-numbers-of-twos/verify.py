"""Bank number_theory c1-467: 2+22+...(ten 2s) divided by 9; choices 0,2,4,5,8; index 1."""
C=[0,2,4,5,8]; N=[int('2'*k) for k in range(1,11)]; ds=lambda n:sum(map(int,str(n)))
ans=sum(N)%9; assert ans==C[1]==2 and N[-1]>2*10**9
D=[ds(n) for n in N]; assert D==list(range(2,21,2)) and len(D)==10
assert all(n%9==ds(n)%9 for n in range(1,20000)) and all((10**k-1)%9==0 for k in range(20))
assert 20==2*9+2 and 200==2*99+2
assert all(n>=ds(n) and (n-ds(n))%9==0 for n in N) and (sum(N)-sum(D))%9==0   # the swap only takes out nines
pairs=[D[i]+D[-1-i] for i in range(5)]; assert pairs==[22]*5 and sum(D)==5*22==110 and 12*9==108 and 110-108==ans
R=[n%9 for n in N]; assert R[:4]==[2,4,6,8] and D[4]==10 and R[4:9]==[1,3,5,7,0] and D[8]==18
assert sorted(R[:9])==list(range(9)) and sum(R[:9])==36==4*9 and D[9]==20==18+2 and R[9]==2
long=[int('2'*k) for k in range(1,60)]
assert all(sum(long[i:i+9])%9==0 for i in range(50))          # every nine in a row drop out
# traps: A after nine numbers, C 22 alone, E 2222 alone, D number of pairs
assert sum(N[:9])%9==C[0] and 22%9==C[2] and 2222%9==C[4] and len(pairs)==C[3]
# variant
S=[int('7'*k) for k in range(1,6)]; E=[ds(n) for n in S]
assert E==[7,14,21,28,35] and 7+35==14+28==42 and 42+42+21==sum(E)==105 and 11*9==99 and sum(S)%9==6==105-99
print('ok: B, 2; variant 6')
