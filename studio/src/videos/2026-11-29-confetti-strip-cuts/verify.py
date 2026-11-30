"""Verify c1-944: strip folded in half 3 times, straight cuts across; fewest cuts for >= 60 pieces.

Model: the strip is [0, 1]. Folding in half n times maps x to a position in [0, 2^-n] (iterated tent map).
A cut across the folded stack at folded position p (0 < p < 2^-n) cuts the open strip at every x mapping to p.
Pieces after unfolding = distinct cut positions + 1 (a 1-D strip; cuts are straight and transverse).
"""
from fractions import Fraction as F
import random, math

def fold_pos(x, n):
    """Position of strip point x after folding in half n times (right end onto left end)."""
    w = F(1)
    for _ in range(n):
        w /= 2
        if x > w:
            x = 2 * w - x
    return x

def preimages(p, n):
    """All x in [0,1] with fold_pos(x, n) == p: segment i of width 2^-n holds p (i even) or width - p (i odd)."""
    s = F(1, 2 ** n)
    xs = [i * s + (p if i % 2 == 0 else s - p) for i in range(2 ** n)]
    assert all(fold_pos(x, n) == p for x in xs)
    return xs

def pieces(cuts, n):
    marks = set()
    for p in cuts:
        marks.update(preimages(p, n))
    return len(marks) + 1

# layers double: 2, 4, 8 (and 16 for the variant)
assert [2 ** n for n in (1, 2, 3, 4)] == [2, 4, 8, 16]

# every crease (multiple of 1/8) lands at an END of the folded stack (0 or 1/8): a cut across the stack misses them
for j in range(1, 8):
    assert fold_pos(F(j, 8), 3) in (0, F(1, 8))

# one cut through 8 layers -> 8 distinct marks -> 9 pieces, for any interior cut position
random.seed(1)
for _ in range(200):
    p = F(random.randint(1, 9999), 10000 * 8)
    assert len(set(preimages(p, 3))) == 8
    assert pieces([p], 3) == 9

# k distinct cuts -> 8k + 1 pieces (marks from different cuts never coincide); this is the max and always achieved
for k in range(1, 21):
    for _ in range(20):
        cuts = set()
        while len(cuts) < k:
            cuts.add(F(random.randint(1, 9999), 10000 * 8))
        assert pieces(cuts, 3) == 8 * k + 1
# two cuts: 16 marks, 17 pieces
assert 8 * 2 == 16 and 8 * 2 + 1 == 17

table = [8 * k + 1 for k in range(1, 9)]
assert table == [9, 17, 25, 33, 41, 49, 57, 65]
answer = min(k for k in range(1, 100) if 8 * k + 1 >= 60)
assert answer == 8
choices = [7, 8, 9, 10, 15]
correct_index = 1
assert choices[correct_index] == answer

# Solution 1 lines: seven cuts 8*7=56, +1 = 57 (three short of 60); one more cut adds 8: 57+8 = 65
assert 8 * 7 == 56 and 56 + 1 == 57 and 60 - 57 == 3 and 57 + 8 == 65

# Solution 2: start with 1 piece, need 59 more; each cut adds 8; 59 = 7*8 + 3 -> 7 cuts add 56, 3 short -> 8 cuts
assert 60 - 1 == 59 and 59 == 7 * 8 + 3 and 7 + 1 == 8
assert math.ceil(F(59, 8)) == 8

# Traps (as spoken)
# A, 7 (bank note): 60 / 8 rounded down. Eight sevens are fifty-six, four left over.
assert 60 // 8 == 7 and 8 * 7 == 56 and 60 - 56 == 4
assert 8 * 7 + 1 == 57 < 60
# C, 9: if each cut added only 7 pieces (one fewer than the layers): 7k + 1. 8 cuts -> 57, 9 cuts -> 64
assert 7 * 8 + 1 == 57 and 7 * 9 + 1 == 64
assert min(k for k in range(1, 100) if 7 * k + 1 >= 60) == 9
# D, 10: "two layers per fold: two times three, six" layers. 9 cuts -> 55, 10 cuts -> 61
assert 2 * 3 == 6 and 6 * 9 + 1 == 55 and 6 * 10 + 1 == 61
assert min(k for k in range(1, 100) if 6 * k + 1 >= 60) == 10
# E, 15: if you counted only two folds: 4 layers. 14 cuts -> 57, 15 cuts -> 61
assert 4 * 14 + 1 == 57 and 4 * 15 + 1 == 61
assert min(k for k in range(1, 100) if 4 * k + 1 >= 60) == 15

# Variant: fold in half 4 times (16 layers), at least 81 pieces.
for k in range(1, 8):
    cuts = set()
    while len(cuts) < k:
        cuts.add(F(random.randint(1, 9999), 10000 * 16))
    assert pieces(cuts, 4) == 16 * k + 1
v_answer = min(k for k in range(1, 100) if 16 * k + 1 >= 81)
assert v_answer == 5
# lines: 4 cuts: 16*4 = 64, +1 = 65 (sixteen short of 81); one more cut adds 16: 65 + 16 = 81, exactly
assert 16 * 4 == 64 and 64 + 1 == 65 and 81 - 65 == 16 and 65 + 16 == 81
# work backwards: need 80 more, 80 = 5 * 16 exactly
assert 81 - 1 == 80 and 80 == 5 * 16
# forgetting the +1 (16k >= 81) gives 6: the +1 decides it here
assert min(k for k in range(1, 100) if 16 * k >= 81) == 6

# Off-scale figure (brief): the pre-pause figure has no lengths; the packet is drawn with no countable 8 layer lines
# and at most 3 sample cuts, so nothing on it counts out 7, 8, 9, 10 or 15.
print("all checks pass: answer", answer, "(choice B), variant", v_answer)
