"""AMC 8 Core Strategies #13: Pick an easy number. Checks every number said in the video.
Sources: demo = amc_practice_amc8_arithmetic_template:c1-062 (pizza);
ex1 = amc_practice_amc8_mock_test_template:c3-099 (glasses, no choices);
ex2 (hook) = own (singers and dancers); ex3 = own (cut square); traps = own (choir, jar, club);
challenge = own (marbles swapped)."""
from fractions import Fraction as F

# demo + safe: slices (total, Ana, left, Ben, left)
def pizza(n):
    ana = F(n, 3); ben = (n - ana) / 4
    return ana, n - ana, ben, n - ana - ben
assert pizza(12) == (4, 8, 2, 6)
assert pizza(24) == (8, 16, 4, 12)
assert {pizza(n)[3] / n for n in range(1, 200)} == {F(1, 2)}

# ex1: glasses
def glasses(n):
    g = F(60, 100) * n; b = n - g
    return g, b, F(20, 100) * g, F(40, 100) * b
assert glasses(100) == (60, 40, 12, 16) and 12 + 16 == 28
assert {sum(glasses(n)[2:]) / n for n in range(1, 200)} == {F(28, 100)}
assert 20 + 40 == 60  # trap

# ex2: every whole-number club, by brute force over (singers, dancers, both)
clubs = [(s, d, b) for s in range(1, 121) for d in range(1, 121) for b in range(1, min(s, d) + 1)
         if 5 * b == 2 * s and 4 * b == 3 * d]
assert min(clubs, key=lambda c: c[2]) == (15, 8, 6)
assert {F(b, s + d - b) for s, d, b in clubs} == {F(6, 17)}
assert 6 // 2 * 5 == 15 and 6 // 3 * 4 == 8 and 15 + 8 == 23 and 23 - 6 == 17
ex2 = [F(6, 23), F(3, 10), F(6, 17), F(23, 40), F(11, 17)]
assert ex2 == sorted(ex2) and len(set(ex2)) == 5 and ex2.index(F(6, 17)) == 2  # C
assert F(2, 5) * F(3, 4) == F(3, 10)              # B multiplies
assert (F(2, 5) + F(3, 4)) / 2 == F(23, 40)       # D average
assert (15 - 6) + (8 - 6) == 11                   # E only one

# ex3: find the cut w (short side of the smaller rectangle) for a given side by exact search
def cut(side, grid=240):
    hits = [w for w in (F(side * k, grid) for k in range(1, grid // 2 + 1))
            if 7 * 2 * (side + w) == 5 * 2 * (side + side - w)]
    assert len(hits) == 1
    return hits[0]
for side in range(1, 30):
    w = cut(side)
    p, q = 2 * (side + w), 2 * (side + side - w)
    assert p + q == 6 * side and F(p, q) == F(5, 7)
    assert side * w / F(side * side) == F(1, 4)
w = cut(2)
assert w == F(1, 2) and 2 * (2 + w) == 5 and 2 * (2 + 2 - w) == 7 and 5 + 7 == 12 == 6 * 2
assert 5 - 2 * 2 == 1 and 2 * w == 1 and 2 * 2 == 4
assert cut(4) * 4 == 4 and 4 * 4 == 16
ex3 = [F(1, 4), F(1, 3), F(5, 12), F(5, 7), F(3, 4)]
assert ex3 == sorted(ex3) and ex3.index(F(1, 4)) == 0  # A
assert (2 * w) / (2 * (2 - w)) == F(1, 3) and 2 * (2 - w) / 4 == F(3, 4)

# trap 1: choir, 2/5 boys, 12 boys
assert [n for n in range(1, 1000) if F(2, 5) * n == 12] == [30] and 12 / 2 == 6 and 6 * 5 == 30
assert F(2, 5) * 100 == 40
# trap 2: half-full jar plus 3 cups depends on the jar
jar = lambda n: (F(n, 2) + 3) / n
assert jar(12) == F(9, 12) == F(3, 4) and jar(6) == 1
# trap 3: 10 singers and 8 dancers clash
assert F(2, 5) * 10 == 4 and F(3, 4) * 8 == 6 and (10, 8) not in {(s, d) for s, d, _ in clubs}
# tips
assert 3 * 4 == 12 and F(10, 3).denominator != 1

# challenge: a quarter of the red marbles become blue, then red == blue
jars = [(r, b) for r in range(4, 200, 4) for b in range(1, 200) if r - r // 4 == b + r // 4]
assert (4, 2) in jars and {F(r, r + b) for r, b in jars} == {F(2, 3)}
ch = [F(1, 3), F(1, 2), F(4, 7), F(2, 3), F(3, 4)]
assert ch == sorted(ch) and ch.index(F(2, 3)) == 3  # D
# 1/3 blue at first, 1/2 red now, 4/7 = 4 red with 3 blue (swap not undone), 3/4 of the red stay

# figures (Composition): 60 px per kid in the bars; the cut square before / after the pause
assert 450 + 9 * 60 == 990 and 990 + 6 * 60 == 1350 == 450 + 15 * 60 and 990 + 8 * 60 == 1470
assert 2 * 6 == 12 and 4 * 4 == 16 and 6 * 10 == 60 and 4 * 10 == 40  # dots with glasses, columns of kids
shown = F(420 - 220, 560)
assert min(ex3, key=lambda c: abs(c - shown)) != F(1, 4) and F(360 - 220, 560) == F(1, 4)

print("pick an easy number: all checks pass")
