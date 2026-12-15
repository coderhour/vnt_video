"""Verify amc_practice_amc10_counting_template:c2-056 and every number the narration states."""
from itertools import combinations
from math import comb

def ok(s, smallest_odd=True):
    if (s[0] % 2 == 1) != smallest_odd:
        return False
    return all((s[i+1] - s[i]) % 2 == 1 for i in range(len(s) - 1))

# main question: brute force
count = sum(ok(s) for s in combinations(range(1, 21), 5))
assert count == 792
choices = [462, 495, 792, 1287, 1584]
assert choices[2] == count  # correct_index 2

# asked: odd gaps 1->4, 8->11; even gap 3->5
assert (4 - 1) % 2 == 1 and (11 - 8) % 2 == 1 and (5 - 3) % 2 == 0
# example set
ex = (3, 8, 9, 14, 19)
assert ok(ex)
assert [ex[i+1] - ex[i] for i in range(4)] == [5, 1, 5, 5]

# sol1: parity matches place
for s in combinations(range(1, 21), 5):
    if ok(s):
        assert all(s[k] % 2 == (k + 1) % 2 for k in range(5))
# subtract place, halve
sub = [ex[k] - (k + 1) for k in range(5)]
assert sub == [2, 6, 6, 10, 14]
b = [x // 2 for x in sub]
assert b == [1, 3, 3, 5, 7]
# gap 1 -> repeat; gap 3 or 5 -> climb by 1 or 2
assert (1 - 1) // 2 == 0 and (3 - 1) // 2 == 1 and (5 - 1) // 2 == 2
# range: smallest (1-1)/2 = 0 ; largest (19-5)/2 = 7
assert (1 - 1) // 2 == 0 and 19 - 5 == 14 and 14 // 2 == 7
# bijection: sets <-> nondecreasing lists in 0..7
bs = set()
for s in combinations(range(1, 21), 5):
    if ok(s):
        bb = tuple((s[k] - (k + 1)) // 2 for k in range(5))
        assert all(0 <= x <= 7 for x in bb) and list(bb) == sorted(bb)
        bs.add(bb)
from itertools import combinations_with_replacement
allb = set(combinations_with_replacement(range(8), 5))
assert bs == allb
# backwards: double and add place
assert [2 * b[k] + (k + 1) for k in range(5)] == list(ex)
# spread trick
c = [b[k] + k for k in range(5)]
assert c == [1, 4, 5, 8, 11]
assert 7 + 4 == 11
spread = {tuple(x[k] + k for k in range(5)) for x in allb}
assert spread == set(combinations(range(12), 5))
assert 12 * 11 * 10 * 9 * 8 == 95040 and 5 * 4 * 3 * 2 * 1 == 120
assert 95040 // 120 == 792 == comb(12, 5)

# sol2: gaps
assert 3 == 1 + 2 and 8 - 3 == 1 + 4 and 9 - 8 == 1 + 0 and 14 - 9 == 1 + 4 and 19 - 14 == 1 + 4
extras = [2, 4, 0, 4, 4]
halves = [e // 2 for e in extras]
assert halves == [1, 2, 0, 2, 2] and sum(halves) == 7
assert 1 + 4 + 2 * sum(halves) == 19
# T <= 7 from 1 + 4 + 2T <= 19 (last number odd so <= 19)
assert max(T for T in range(20) if 1 + 4 + 2 * T <= 19) == 7
# 6 piles summing to 7: 7 stars + 5 bars = 12 spots, choose 5
n6 = sum(1 for p in combinations_with_replacement(range(6), 7))  # multisets of size 7 over 6 piles
assert n6 == comb(12, 5) == 792 and 7 + 5 == 12

# traps
assert comb(11, 5) == 462          # new numbers stop at 6
assert comb(13, 5) == 1287         # new numbers reach 8
assert 2 * 8 + 5 == 21             # 8 needs last number 21
assert comb(12, 4) == 495          # choose 4 instead of 5
even_start = sum(ok(s, smallest_odd=False) for s in combinations(range(1, 21), 5))
assert count + even_start == 1584 == 2 * 792

# variant: 4 numbers from 1..15
v = sum(ok(s) for s in combinations(range(1, 16), 4))
assert v == 126 == comb(9, 4)
assert 14 - 4 == 10 and 10 // 2 == 5 and 5 + 3 == 8
assert 9 * 8 * 7 * 6 == 3024 and 4 * 3 * 2 * 1 == 24 and 3024 // 24 == 126
# variant: last number even (place 4), at most 14
for s in combinations(range(1, 16), 4):
    if ok(s):
        assert s[3] % 2 == 0 and s[3] <= 14

print("all checks pass: 792 (C), variant 126")
