"""AMC 8 Core Strategies #2: Organized lists and trees. Brute-force checks for every number said in the video.
Sources: demo = own (two different numbers from 1-4, distinct sums);
ex1 = amc_practice_amc8_counting_template:c1-887 (coin 3 flips, heads twice in a row; shown without choices);
ex2 = amc_practice_amc8_mixed_template:c1-894 (boxes of volume 36; choices changed to 5, 7, 8, 9, 36 so each wrong one has a cause);
ex3 (hook) = amc_practice_amc8_arithmetic_template:c1-970 (3n+1 machine, 1 after the 6th step);
trap 4 = own (three-digit numbers with only odd digits); challenge = amc_practice_amc8_mock_test_template:c2-167."""
from fractions import Fraction as F
from itertools import combinations, product

# demo: pairs from 1..4, sums
pairs = list(combinations(range(1, 5), 2))
assert pairs == [(1, 2), (1, 3), (1, 4), (2, 3), (2, 4), (3, 4)]
sums = [a + b for a, b in pairs]
assert sums == [3, 4, 5, 5, 6, 7] and len(set(sums)) == 5

# ex1: three flips, at least two heads in a row
outs = ["".join(p) for p in product("HT", repeat=3)]
assert outs == ["HHH", "HHT", "HTH", "HTT", "THH", "THT", "TTH", "TTT"]  # tree order, top to bottom
good = [o for o in outs if "HH" in o]
assert good == ["HHH", "HHT", "THH"]
assert F(len(good), 8) == F(3, 8)
assert [o for o in outs if o.count("H") >= 2 and "HH" not in o] == ["HTH"]
assert all(o.count("H") <= 1 for o in ["HTT", "THT", "TTH", "TTT"])
assert F(sum(o.count("H") >= 2 for o in outs), 8) == F(1, 2)  # "any two heads" slip

# ex2: boxes a <= b <= c, abc = 36
boxes = [(a, b, c) for a in range(1, 37) for b in range(a, 37) for c in range(b, 37) if a * b * c == 36]
rows = {a: [x for x in boxes if x[0] == a] for a in (1, 2, 3)}
assert rows[1] == [(1, 1, 36), (1, 2, 18), (1, 3, 12), (1, 4, 9), (1, 6, 6)]
assert rows[2] == [(2, 2, 9), (2, 3, 6)]
assert rows[3] == [(3, 3, 4)]
assert len(boxes) == 8 == 5 + 2 + 1 and all(a <= 3 for a, _, _ in boxes)
assert 4 ** 3 == 64 > 36 and 3 ** 3 == 27 <= 36  # stop rule / pro tip
assert sum(1 for d in range(1, 37) if 36 % d == 0) == 9  # choice D = divisors of 36
ordered = [(a, b, c) for a in range(1, 37) for b in range(1, 37) for c in range(1, 37) if a * b * c == 36]
assert len(ordered) == 36  # choice E = every box in every order
assert 5 + 2 == 7  # choice B forgets 3x3x4
choices2 = [5, 7, 8, 9, 36]
assert choices2.index(len(boxes)) == 2  # C

# ex3: halve if even, 3n+1 if odd; starts giving exactly 1 after the 6th step
def step(n):
    return n // 2 if n % 2 == 0 else 3 * n + 1
def run(n, k):
    for _ in range(k):
        n = step(n)
    return n
starts = [n for n in range(1, 10000) if run(n, 6) == 1]
assert starts == [1, 8, 10, 64]
assert [run(1, k) for k in range(1, 7)] == [4, 2, 1, 4, 2, 1]
def back(n):  # numbers one step before n
    out = [2 * n]
    if (n - 1) % 3 == 0 and (n - 1) // 3 > 0 and ((n - 1) // 3) % 2 == 1:
        out.append((n - 1) // 3)
    return out
levels = [[1]]
for _ in range(6):
    levels.append([p for n in levels[-1] for p in back(n)])
assert levels[1:] == [[2], [4], [8, 1], [16, 2], [32, 5, 4], [64, 10, 8, 1]]
assert back(1) == [2] and back(2) == [4] and back(32) == [64] and back(5) == [10]
assert 3 * 1 + 1 == 4 and 3 * 5 + 1 == 16
# wrong choices: C = forget 1 at the end (3); B = miss the 1 under 4 (2); A = doubling only (1)
assert len([x for x in levels[6] if x != 1]) == 3
lv = [[1]]
for _ in range(6):
    lv.append([p for n in lv[-1] for p in back(n) if not (n == 4 and p == 1)])
assert lv[6] == [64, 10] and len(lv[6]) == 2
assert 2 ** 6 == 64
choices3 = [1, 2, 3, 4, 5]
assert choices3.index(len(starts)) == 3  # D

# trap 4: three-digit numbers with only odd digits
assert sum(all(int(d) % 2 for d in str(n)) for n in range(100, 1000)) == 125 == 5 * 5 * 5

# challenge: rectangles, perimeter 36, area a multiple of 5
rects = [(a, 18 - a) for a in range(1, 10)]
assert len(rects) == 9 and rects[0] == (1, 17) and rects[-1] == (9, 9)
hit = [r for r in rects if (r[0] * r[1]) % 5 == 0]
assert hit == [(3, 15), (5, 13), (8, 10)]
print("all checks pass")
