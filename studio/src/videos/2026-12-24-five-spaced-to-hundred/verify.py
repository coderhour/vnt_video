"""Sets of five evenly spaced positive integers with sum 100: 9 (B). Variant seven numbers, sum 105: 4."""
CH=[8,9,10,18,20]; IDX=1
def solve(k,T,lo=1): return [[f+i*d for i in range(k)] for d in range(1,T+1) for f in range(lo,T+1) if sum(f+i*d for i in range(k))==T]
G=solve(5,100); assert len(G)==9==CH[IDX]
assert sum([3,5,7,9,11])==35 and all(s[2]==20==100//5 for s in G)
st=[s[1]-s[0] for s in G]; assert st==list(range(1,10))
assert G[0]==[18,19,20,21,22] and G[1]==[16,18,20,22,24] and G[8]==[2,11,20,29,38]
assert all(x[0]-y[0]==2 for x,y in zip(G,G[1:]))
# solution 2
assert 1+2+3+4==10 and sorted(s[0] for s in G)==list(range(2,19,2)) and all(s[0]+2*d==20 for s,d in zip(G,st))
# traps
Z=solve(5,100,0); assert len(Z)==CH[2] and [s for s in Z if s not in G]==[[0,10,20,30,40]]
assert len({tuple(s) for s in G}|{tuple(s[::-1]) for s in G})==CH[3]
assert len({tuple(s) for s in Z}|{tuple(s[::-1]) for s in Z})==CH[4]
assert sum(d>1 for d in st)==CH[0]
# variant
V=solve(7,105); assert len(V)==4 and 105//7==15 and [s[1]-s[0] for s in V]==[1,2,3,4] and all(s[3]==15 for s in V)
assert V[3]==[3,7,11,15,19,23,27] and 15-3*4==3 and 15-3*5==0
print('OK',len(G),len(V))
