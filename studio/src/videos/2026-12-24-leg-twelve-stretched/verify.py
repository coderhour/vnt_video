"""Verify c1-433: right triangles with whole sides and a leg of 12, largest hypotenuse."""
from math import isqrt
CH = [13, 15, 20, 35, 37]
def tri(n):
    """all (b, c): c - b >= 1 forces b < n^2/2"""
    return [(b, isqrt(n*n+b*b)) for b in range(1, n*n) if isqrt(n*n+b*b)**2 == n*n+b*b]
T = tri(12)
assert T == [(5, 13), (9, 15), (16, 20), (35, 37)] and max(c for _, c in T) == 37 == CH[4]
# solution 1
assert 12**2 == 144 and all((c-b)*(c+b) == 144 and (c-b)+(c+b) == 2*c for b, c in T)
P = [(u, 144//u) for u in range(1, 13) if 144 % u == 0]
sums = [u+v for u, v in P]
assert sums == sorted(sums, reverse=True) and P[:2] == [(1, 144), (2, 72)] and sums[:2] == [145, 74]
assert 145 % 2 == 1 and 74//2 == 37 and 72-37 == 35 and 35**2 == 1225 and 144+1225 == 1369 == 37**2
# solution 2
assert all(((b+1)**2 - b*b) % 2 == 1 and (b+2)**2 == b*b + 4*b + 4 for b in range(500))
assert 4*35+4 == 144
step = [((144/k - k)/2, (144/k + k)/2) for k in range(2, 12)]      # (b, c) for step k
assert all(x[0] > y[0] and x[1] > y[1] for x, y in zip(step, step[1:]))
assert 144 % 2 == 0 and all((12*12 + b*b < 12*12 + (b+1)**2) for b in range(500))      # same leg 12: smaller b, smaller c
assert [(b, c) for b, c in step if b == int(b) and c == int(c)] == T[::-1]                # steps 2, 4, 6, 8
# multiplying out: c*c + c*b - b*c - b*b
assert all((c-b)*(c+b) == c*c + c*b - b*c - b*b == c*c - b*b for c in range(40) for b in range(40))
# traps
assert (5, 13) in T and (9, 15) in T and (16, 20) in T and CH[:3] == [c for _, c in T[:3]] and CH[3] == T[-1][0] == 35
# variant: leg 9
V = tri(9)
assert max(V, key=lambda t: t[1]) == (40, 41) and 9**2 == 81 and 1+81 == 82 and 82//2 == 41 and 81-41 == 40
# recap rule for every leg: the smallest factor with an even sum gives the longest hypotenuse
for n in range(3, 60):
    f = [(u + n*n//u)//2 for u in range(1, n) if n*n % u == 0 and (u + n*n//u) % 2 == 0]
    assert f[0] == max(c for _, c in tri(n))
# off-scale generic triangle before the pause: legs 240 x 300 px, hypotenuse reads nearest 20
r = (240**2 + 300**2)**.5/240*12
assert min(CH, key=lambda c: abs(c-r)) == 20
# sol2 picture: the two L-shaped gaps (squares in px) have the same area, and the wider one has the smaller b and c
s2 = ((260+56)**2 - 260**2 - 90**2)/(2*90)
assert abs((s2+90)**2 - s2**2 - (316**2 - 260**2)) < 1e-6 and s2 < 260 and s2+90 < 316
print('all checks pass: 37 (E), variant 41')
