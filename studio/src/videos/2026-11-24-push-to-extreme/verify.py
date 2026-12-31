"""AMC 8 Core Strategies #3: Push to the extreme. Brute-force checks for every number said in the video.
Sources: demo = own (4 tests, mean 90, max 100); ex1 = amc_practice_amc8_arithmetic_template:c1-227 (pizza / tacos);
ex2 = amc_practice_amc8_number_theory_template:c1-863 (90 as different odd numbers);
ex3 (hook) = amc_practice_amc8_mock_test_template:c2-660 (7 numbers, mean 10, median 9, 12 most often);
trap 1 = amc_practice_amc8_mock_test_template:c2-514; trap 2 = amc_practice_amc8_mock_test_template:c3-115;
challenge = amc_practice_amc8_mock_test_template:c2-050 (5 scores, mean 80, median 85, only mode 90)."""
from collections import Counter
from itertools import combinations, combinations_with_replacement as cwr

# demo: four scores 0..100, mean 90 -> lowest possible single score
assert 4 * 90 == 360
lows = {min(a, b, c, 360 - a - b - c) for a in range(101) for b in range(101) for c in range(101)
        if 0 <= 360 - a - b - c <= 100}
assert min(lows) == 60 and 360 - 3 * 100 == 60 and (100 * 3 + 60) / 4 == 90

# ex1: 100 students, 70 pizza, 80 tacos; possible overlaps
both = [b for b in range(0, 71) if (70 - b) + (80 - b) + b <= 100]
assert min(both) == 50 and max(both) == 70
assert 100 - 70 == 30 and 80 - 30 == 50 and 50 + 20 + 30 == 100 and 70 + 80 - 100 == 50

# ex2: 90 as a sum of different odd positive numbers, most terms
best = {0: 0}  # sum -> most terms, 0/1 knapsack over odd numbers
for o in range(1, 91, 2):
    for s in sorted(best, reverse=True):
        if s + o <= 90 and best.get(s + o, -1) < best[s] + 1:
            best[s + o] = best[s] + 1
assert best[90] == 8
assert [sum(range(1, 2 * k, 2)) for k in (1, 2, 3, 4, 9, 10)] == [1, 4, 9, 16, 81, 100]
assert sum(range(1, 14, 2)) == 49 and len(range(1, 14, 2)) == 7 and 49 + 41 == 90 and 41 % 2 == 1 and 41 > 13
assert (9 % 2 == 1) and 90 % 2 == 0  # nine odd numbers add to an odd number
assert 90 // 2 == 45  # choice E story
assert all(sum(c) % 2 == 1 for c in combinations(range(1, 30, 2), 7))  # choice A: 7 odd numbers give an odd total
assert all(sum(c) % 2 == 1 for c in combinations(range(1, 24, 2), 9))  # 9 likewise

# ex3: seven positive whole numbers, sum 70, median 9, 12 strictly most frequent -> greatest smallest
def lists7():
    for lo in cwr(range(1, 10), 3):          # a1<=a2<=a3<=9
        for hi in cwr(range(9, 71), 3):      # 9<=a5<=a6<=a7
            if sum(lo) + 9 + sum(hi) == 70:
                L = lo + (9,) + hi
                c = Counter(L)
                if all(c[12] > v for k, v in c.items() if k != 12):
                    yield L
ok = list(lists7())
smallest = {L[0] for L in ok}
assert max(smallest) == 8 and 9 not in smallest  # 7 happens to be impossible too: the video never says 5-7 work
assert (8, 8, 9, 9, 12, 12, 12) in ok and 7 * 10 == 70 and 3 * 12 == 36 and 70 - 36 - 9 == 25 and 25 - 8 == 17
assert all(L[:3] == (8, 8, 9) for L in ok if L[0] == 8 and L[4:] == (12, 12, 12))
# with smallest 9 the first four are all 9: twelve would need 5 copies, only 3 spots after the median
assert 7 - 4 == 3
assert not any(Counter((9,) * 4 + hi)[12] > Counter((9,) * 4 + hi)[9] for hi in cwr(range(9, 71), 3))  # 3 twelves never beat 4 nines
assert 12 * 3 == 9 * 4  # so the brief's tally '12 x 3 < 9 x 4' is false as an equation: the scene compares copies, 3 and 5

# trap 1: five different positive numbers, median 10, sum 60 -> largest
t1 = max(L[4] for L in combinations(range(1, 61), 5) if L[2] == 10 and sum(L) == 60)
t1_any = max(L[4] for L in cwr(range(1, 61), 5) if L[2] == 10 and sum(L) == 60)
assert t1 == 36 and t1_any == 38 and 1 + 1 + 10 + 10 == 22 and 60 - 22 == 38 and 1 + 2 + 10 + 11 == 24 and 60 - 24 == 36 and 5 * 12 == 60

# trap 2: six different whole numbers, smallest 4, mean 10 -> least largest
t2 = min(L[5] for L in combinations(range(4, 61), 6) if L[0] == 4 and sum(L) == 60)
assert t2 == 14 and 4 + 9 + 10 + 11 + 12 + 13 == 59 and 4 + 9 + 10 + 11 + 12 + 14 == 60 and 6 * 10 == 60

# challenge (next video answers it): five scores 0..100, mean 80, median 85, 90 the only mode -> lowest
def only_mode_90(L):
    c = Counter(L)
    return c[90] > max(v for k, v in c.items() if k != 90) if len(c) > 1 else L[0] == 90
ch = min(L[0] for a in range(101) for b in range(a, 86) for d in range(85, 101) for L in [(a, b, 85, d, 400 - a - b - 85 - d)]
         if d <= L[4] <= 100 and only_mode_90(L))
assert ch == 51 and 5 * 80 == 400 and 400 - 85 - 180 == 135 and 135 - 84 == 51 and 135 - 85 == 50
print("all push-to-extreme checks pass")
