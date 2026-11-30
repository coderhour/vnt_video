"""AMC 8 Core Strategies #4: Use the answer choices. Brute-force checks for every number said in the video.
Sources: demo = amc_practice_amc8_arithmetic_template:c1-988 (choices changed from 5/10/15/20/35 to 5/12/14/15/20 so
the first test misses and shows "move up"); ex1 = amc_practice_amc8_arithmetic_template:c1-881;
ex2 = amc_practice_amc8_arithmetic_template:c1-945; ex3 (hook) = amc_practice_amc8_mock_test_template:c2-840;
trap 4 = own (the Percent formula video's +20% / -20%); challenge = amc_practice_amc8_number_theory_template:c1-853."""
from fractions import Fraction as F

# demo: Ana + dad = 50; ten years ago dad = 5 * Ana
sols = [a for a in range(1, 50) if a - 10 > 0 and (50 - a - 10) == 5 * (a - 10)]
assert sols == [15]
choices = [5, 12, 14, 15, 20]
assert 5 - 10 == -5                                   # "minus five"
assert 50 - 14 == 36 and (14 - 10, 36 - 10) == (4, 26) and F(26, 4) == F(13, 2)  # six and a half times
assert (15 - 10, 35 - 10) == (5, 25) and 25 == 5 * 5
assert F(50 - 12 - 10, 12 - 10) == 14                 # twelve gives fourteen times
assert F(50 - 20 - 10, 20 - 10) == 2                  # twenty gives only twice
ratio = {a: F(40 - a, a - 10) for a in choices if a > 10}
assert all(ratio[x] > ratio[y] for x, y in zip(sorted(ratio), sorted(ratio)[1:]))  # older Ana -> smaller ratio ("move up")
assert all(a + (50 - a) == 50 for a in choices)       # trap one: every choice fits the sum

# ex1: 3, 8, 13, 18, ... (+5); which is in the list
lst = set(range(3, 1000, 5))
assert {n % 10 for n in lst} == {3, 8}
ex1 = [50, 62, 73, 85, 97]
assert [n for n in ex1 if n in lst] == [73] and "ABCDE"[ex1.index(73)] == "C"
assert [n % 10 for n in ex1] == [0, 2, 3, 5, 7]
assert 3 + 5 * 14 == 73

# ex2: each buyer takes half + 1; three buyers; 1 left
def run(n):
    trail = [n]
    for _ in range(3):
        if n % 2:
            return None, trail
        n = n - (n // 2 + 1)
        trail.append(n)
    return n, trail
ex2 = [8, 11, 15, 22, 46]
assert [s for s in range(1, 1000) if run(s)[0] == 1] == [22]
assert [s for s in ex2 if run(s)[0] == 1] == [22] and "ABCDE"[ex2.index(22)] == "D"
back = [1]
for _ in range(3):
    back.append((back[-1] + 1) * 2)
assert back == [1, 4, 10, 22]                         # 1 ->2 ->4, 4 ->5 ->10, 10 ->11 ->22
assert run(22)[1] == [22, 10, 4, 1]                   # forward check
assert (22 // 2 + 1, 10 // 2 + 1, 4 // 2 + 1) == (12, 6, 3)
assert 11 % 2 == 1 and 15 % 2 == 1                    # odd starts: half isn't whole
assert 1 * 2 ** 3 == 8                                # forgets the extra egg
wrong = [1]
for _ in range(3):
    wrong.append(wrong[-1] * 2 + 1)
assert wrong == [1, 3, 7, 15]                         # double first, then add one
assert 10 + 1 == 11                                   # adds one, forgets to double
assert (22 + 1) * 2 == 46                             # a fourth undo

# ex3: Grandpa two-digit G, grandson = swap(G), G - g = 54, G + 1 = 4 (g + 1)
swap = lambda n: (n % 10) * 10 + n // 10
sol = [G for G in range(10, 100) if G - swap(G) == 54 and G + 1 == 4 * (swap(G) + 1)]
assert sol == [71]
ex3 = [60, 71, 72, 82, 93]
assert "ABCDE"[ex3.index(71)] == "B"
assert 72 - swap(72) == 45 and swap(72) == 27
assert [G for G in ex3 if G - swap(G) == 54] == [60, 71, 82, 93]
assert [(G, swap(G)) for G in [60, 71, 82, 93]] == [(60, 6), (71, 17), (82, 28), (93, 39)]
assert (83, 29, 4 * 29) == (82 + 1, 28 + 1, 116)
assert (72, 18, 4 * 18) == (71 + 1, 17 + 1, 72)
assert 4 * (6 + 1) == 28 and 4 * (39 + 1) == 160 and 71 + 1 == 72
over = {G: 4 * (swap(G) + 1) - (G + 1) for G in [60, 71, 82, 93]}
assert over[60] < 0 == over[71] < over[82] < over[93]  # "too big -> move down"

# trap four: +20% then -20%
assert F(12, 10) * F(8, 10) == F(96, 100)

# challenge (next video answers it): 9 people, each shakes exactly k hands; which k could be? -> 4 only
def regular_exists(n, k):
    if n * k % 2:
        return False
    # circulant: i shakes with i±1..i±k/2 (k even); odd k on odd n impossible by the handshake count
    edges = {frozenset((i, (i + d) % n)) for i in range(n) for d in range(1, k // 2 + 1)}
    return all(sum(i in e for e in edges) == k for i in range(n))
ch = [1, 3, 4, 5, 7]
assert [k for k in ch if regular_exists(9, k)] == [4] and "ABCDE"[ch.index(4)] == "C"
print("all checks pass")
