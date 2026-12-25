"""|x-1| + |y+2| <= 3 -> 25 (C). Variant |x+5| + |y-2| <= 4 -> 41."""
from collections import Counter
R = range(-30, 31)
def sols(a, b, k): return [(x, y) for x in R for y in R if abs(x - a) + abs(y - b) <= k]
choices = [16, 24, 25, 28, 49]
S = sols(1, -2, 3)
assert S == [(x, y) for x in R for y in R if abs(x - 1) + abs(y + 2) <= 3]
assert len(S) == 25 == choices[2]
# asked: (2, 0) scores 1 + 2 = 3
assert (abs(2 - 1), abs(0 + 2)) == (1, 2) and (2, 0) in S
# solution 1: rings, and how each splits into sideways / up-down steps
def ring(a, b, k): return Counter(abs(x - a) + abs(y - b) for x, y in sols(a, b, k))
def split(a, b, d, k): return Counter((abs(x - a), abs(y - b)) for x, y in sols(a, b, k) if abs(x - a) + abs(y - b) == d)
assert [ring(1, -2, 3)[d] for d in range(4)] == [1, 4, 8, 12] and 1 + 4 + 8 + 12 == 25
s2, s3 = split(1, -2, 2, 3), split(1, -2, 3, 3)
assert s2[2, 0] + s2[0, 2] == 4 and s2[1, 1] == 4
assert s3[3, 0] + s3[0, 3] == 4 and s3[2, 1] == 4 and s3[1, 2] == 4
# solution 2: columns
col = Counter(x for x, y in S)
assert [col[1 + d] for d in range(4)] == [7, 5, 3, 1] == [col[1 - d] for d in range(4)]
assert (col[0] + col[2], col[-1] + col[3], col[-2] + col[4]) == (10, 6, 2) and 7 + 10 + 6 + 2 == 25
# traps
row = Counter(y for x, y in S)
top = [row[y] for y in range(-2, 2)]
assert top == [7, 5, 3, 1] and sum(top) == choices[0] and sum(row[y] for y in range(-5, -2)) == 9
assert len([p for p in S if p != (1, -2)]) == choices[1]
assert choices[3] > len(S)
sq = [(x, y) for x in range(-2, 5) for y in range(-5, 2)]
assert len(sq) == choices[4] == 7 * 7 and abs(4 - 1) + abs(1 + 2) == 6 and set(S) <= set(sq)
# variant
T = [(x, y) for x in R for y in R if abs(x + 5) + abs(y - 2) <= 4]
assert [ring(-5, 2, 4)[d] for d in range(5)] == [1, 4, 8, 12, 16]
s4 = split(-5, 2, 4, 4)
assert s4[4, 0] + s4[0, 4] == 4 and s4[3, 1] == s4[2, 2] == s4[1, 3] == 4
assert len(T) == 41 == 1 + 4 + 8 + 12 + 16
print("OK 25, variant 41")
