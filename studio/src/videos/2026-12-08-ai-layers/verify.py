"""Every number in narration.json / on screen for ep 10 "Why AI Needs Layers" (math-ai).
Toy: four dots on a 0-4 grid (x = across, y = up), a 2-layer network of yes/no deciders.
Run: python3 studio/src/videos/2026-12-08-ai-layers/verify.py"""
from fractions import Fraction as F
from itertools import product

# 1. The puzzle: blue and red dots in a checker pattern (all inside the 0-4 grid).
BLUE = [(1, 1), (3, 3)]
RED = [(1, 3), (3, 1)]
DOTS = BLUE + RED
assert all(0 <= v <= 4 for d in DOTS for v in d)


# 2. One decider (ep 4): weights 1 and 1, score = across + up, yes (1) if the score is 3 or more, else no (0).
def decider(p, w=(1, 1), target=3):
    return 1 if w[0] * p[0] + w[1] * p[1] >= target else 0


score = {d: d[0] + d[1] for d in DOTS}
assert score == {(1, 1): 2, (3, 3): 6, (1, 3): 4, (3, 1): 4}
assert [decider(d) for d in DOTS] == [0, 1, 1, 1]  # (1,1) no; (3,3), (1,3), (3,1) yes: one blue alone, the other lumped with the reds
# no score equals a target used in the episode (3, 5): no ties on the dots
assert all(score[d] not in (3, 5) for d in DOTS)


# 3. No single straight line splits them. (a) Brute force: every line a*x + b*y >= c with a, b in -20..20 (not both 0)
#    and c on a fine grid; neither "blues yes, reds no" nor "reds yes, blues no".
def splits(a, b, c):
    side = lambda p: a * p[0] + b * p[1] >= c
    s = [side(p) for p in DOTS]
    return (s[0] == s[1]) and (s[2] == s[3]) and (s[0] != s[2])


cs = [F(k, 4) for k in range(-4 * 200, 4 * 200 + 1)]
for a, b in product(range(-20, 21), repeat=2):
    if (a, b) == (0, 0):
        continue
    assert not any(splits(a, b, c) for c in cs), (a, b)
# The three tries drawn in the intro / thumbnail: across = 2, up = 2, across + up = 3. Each fails.
for a, b, c in [(1, 0, 2), (0, 1, 2), (1, 1, 3)]:
    assert not splits(a, b, c) and not splits(-a, -b, -c)
assert [p[0] >= 2 for p in DOTS] == [False, True, False, True]  # across = 2: one blue + one red on each side
# (b) The kid proof: the straight path between the two blues and the one between the two reds both pass through (2, 2):
#     it is the middle point of both. A side of a straight line holds the whole path between any two of its points.
mid = lambda p, q: (F(p[0] + q[0], 2), F(p[1] + q[1], 2))
assert mid(*BLUE) == mid(*RED) == (2, 2)
# (c) The yes side of ANY decider holds the whole path between two of its yes points (it is a straight-line side):
for a, b, c in product(range(-5, 6), range(-5, 6), range(-12, 13)):
    p, q = (1, 1), (3, 3)
    if a * p[0] + b * p[1] >= c and a * q[0] + b * q[1] >= c:
        assert a * 2 + b * 2 >= c

# 4. Two deciders. D1: across + up, yes if 3 or more. D2: same adding, yes if 5 or more.
D1 = lambda p: decider(p, target=3)
D2 = lambda p: decider(p, target=5)
assert [D1(d) for d in DOTS] == [0, 1, 1, 1]
assert [D2(d) for d in DOTS] == [0, 1, 0, 0]  # only blue (3,3) is on D2's yes side
# stripe between the lines: 3 <= x + y < 5 holds both reds, the blues sit outside, one on each side
assert all(3 <= score[d] < 5 for d in RED)
assert score[(1, 1)] < 3 and score[(3, 3)] >= 5


# 5. Layer 2: a third decider, inputs = D1's and D2's answers (1/0), weights 1 and -1; red if its score is 1 or more.
def final_score(p):
    return 1 * D1(p) + (-1) * D2(p)


def colour(p):
    return 'red' if final_score(p) >= 1 else 'blue'


assert final_score((1, 3)) == 1 and colour((1, 3)) == 'red'    # D1 yes (4), D2 no (4 < 5): 1 x 1 + 0 x -1 = 1
assert final_score((3, 1)) == 1 and colour((3, 1)) == 'red'    # same sums as its partner
assert final_score((3, 3)) == 0 and colour((3, 3)) == 'blue'   # both yes: 1 - 1 = 0
assert final_score((1, 1)) == 0 and colour((1, 1)) == 'blue'   # both no: 0
assert [colour(d) for d in BLUE] == ['blue', 'blue'] and [colour(d) for d in RED] == ['red', 'red']
# the whole 0-4 grid (lattice) by colour: red exactly where 3 <= x + y <= 4
grid = {(x, y): colour((x, y)) for x in range(5) for y in range(5)}
assert all((v == 'red') == (3 <= x + y <= 4) for (x, y), v in grid.items())
print('red lattice points:', sorted(p for p, v in grid.items() if v == 'red'))
# continuous check: on a fine grid of the 0-4 square, red exactly in the stripe 3 <= x + y < 5
for i, j in product(range(0, 81), repeat=2):
    p = (F(i, 20), F(j, 20))
    assert (colour(p) == 'red') == (3 <= p[0] + p[1] < 5)

# 6. Try-it 1: the middle point (2, 2). 2 + 2 = 4: D1 yes (4 >= 3), D2 no (4 < 5): score 1 - 0 = 1: red (inside the stripe).
t1 = (2, 2)
assert t1[0] + t1[1] == 4 and D1(t1) == 1 and D2(t1) == 0 and final_score(t1) == 1 and colour(t1) == 'red'
# Try-it 2: (4, 2), 4 across, 2 up. 4 + 2 = 6: both yes, 1 - 1 = 0: blue. Slip: dropping the minus gives 1 + 1 = 2 (red).
t2 = (4, 2)
assert t2[0] + t2[1] == 6 and D1(t2) == 1 and D2(t2) == 1 and final_score(t2) == 0 and colour(t2) == 'blue'
assert D1(t2) + D2(t2) == 2
# mixing x and y can't change these (weights 1 and 1), so no try-it relies on the order
assert final_score((2, 4)) == final_score(t2)

# 7. More shapes: three deciders in layer 1, the next decider says yes only if all three say yes (weights 1, 1, 1, target 3).
#    A: across >= 1 (weights 1, 0). B: up >= 1 (weights 0, 1). C: across + up <= 4, as a decider: -across - up >= -4.
A = lambda p: decider(p, (1, 0), 1)
B = lambda p: decider(p, (0, 1), 1)
C = lambda p: decider(p, (-1, -1), -4)
tri = lambda p: 1 if A(p) + B(p) + C(p) >= 3 else 0
# the yes region is the triangle with corners (1, 1), (3, 1), (1, 3)
for corner in [(1, 1), (3, 1), (1, 3)]:
    assert tri(corner) == 1
assert tri((2, 1)) == 1 and tri((F(3, 2), F(3, 2))) == 1
assert tri((0, 0)) == 0 and tri((3, 3)) == 0 and tri((4, 1)) == 0 and tri((1, 4)) == 0
area = sum(tri((F(2 * i + 1, 200), F(2 * j + 1, 200))) for i in range(400) for j in range(400)) * F(1, 100) ** 2
assert abs(area - 2) < F(1, 20)  # the triangle's area is 2 x 2 / 2 = 2: it really is that triangle
# (deciders in the episode: two in layer 1 + one in layer 2 = three; two layers)
assert 2 + 1 == 3

# 8. Scale [RESNET, He et al. 2015, arXiv 1512.03385 abstract]: "a depth of up to 152 layers"; CIFAR-10 with "1000 layers".
assert 152 // 2 == 76  # (not said; only if a builder wants "76 times our 2 layers")

# 9. Challenge (also in videos/<slug>/challenge_check.py): D1 yes if x + y >= 4, D2 yes if x + y >= 6;
#    layer 2 score = 2 x D1 - 3 x D2; point (4, 3) = 4 across, 3 up.
p = (4, 3)
s = p[0] + p[1]
d1, d2 = int(s >= 4), int(s >= 6)
assert s == 7 and (d1, d2) == (1, 1) and s not in (4, 6)  # no tie with either target
ans = 2 * d1 - 3 * d2
assert ans == -1
slips = {
    'A -7 used the sum 7 instead of yes/no': 2 * s - 3 * s,
    'B -3 forgot decider 1 said yes': 2 * 0 - 3 * d2,
    'D 2 forgot decider 2 said yes': 2 * d1 - 3 * 0,
    'E 5 dropped the minus': 2 * d1 + 3 * d2,
}
assert sorted(slips.values()) == [-7, -3, 2, 5] and ans not in slips.values()
# swapping x and y gives the same point sum (7): no hidden second answer
assert (p[1] + p[0]) == s
print('all checks pass')
