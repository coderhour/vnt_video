"""Verify 2026-11-29-even-digit-sum-nine (amc_practice_amc8_mock_test_template:c1-023).
Q: How many four-digit even numbers have digits that add up to 9?  Choices 45, 70, 95, 125, 165; correct_index 2 (95).
Variant: four-digit even numbers with digit sum 6 -> 34.  Every number the narration states is checked below."""
from math import comb

def ds(n): return sum(map(int, str(n)))
choices = [45, 70, 95, 125, 165]

four = range(1000, 10000)
even9 = [n for n in four if n % 2 == 0 and ds(n) == 9]
ans = len(even9)
assert ans == 95 and choices.index(ans) == 2

# --- Solution 1: fix last digit e; first three digits add to 9 - e
left = {e: 9 - e for e in (0, 2, 4, 6, 8)}
assert left == {0: 9, 2: 7, 4: 5, 6: 3, 8: 1}
by_last = {e: sum(1 for n in even9 if n % 10 == e) for e in (0, 2, 4, 6, 8)}
assert by_last == {0: 45, 2: 28, 4: 15, 6: 6, 8: 1}

def three(S):  # three digits a>=1,b,c summing to S
    return [(a, b, c) for a in range(1, 10) for b in range(10) for c in range(10) if a + b + c == S]
# total 9, by first digit: first digit 1 -> other two add to 8, 9 ways; first digit 2 -> 7, 8 ways ... first digit 9 -> 1 way
for a in range(1, 10):
    ways = sum(1 for t in three(9) if t[0] == a)
    assert ways == 10 - a
assert [p for p in [(b, 8 - b) for b in range(9)]][0] == (0, 8) and len([(b, 8 - b) for b in range(9)]) == 9
assert sum(range(1, 10)) == 45 == len(three(9))
assert sum(range(1, 8)) == 28 == len(three(7))
assert 5 + 4 + 3 + 2 + 1 == 15 == len(three(5))
assert 3 + 2 + 1 == 6 == len(three(3))
assert three(1) == [(1, 0, 0)] and ds(1008) == 9 and 1008 % 2 == 0
assert 45 + 28 + 15 + 6 + 1 == 95

# --- Solution 2: take one from the first digit -> three digits (all may be 0) add to 8 - e; dots and dividers
for e, S in left.items():
    dots = S - 1
    spots = dots + 2
    assert comb(spots, 2) == by_last[e]
    assert dots <= 9  # no digit can pass nine ("at most eight dots")
assert 10 * 9 // 2 == 45 and 8 + 2 == 10
assert [comb(s, 2) for s in (8, 6, 4, 2)] == [28, 15, 6, 1]

# --- Traps
assert by_last[0] == 45                                                   # 45: zero case alone
odd9 = [n for n in four if n % 2 == 1 and ds(n) == 9]
assert len(odd9) == 70                                                    # 70: odd last digit
assert {e: 9 - e for e in (1, 3, 5, 7, 9)} == {1: 8, 3: 6, 5: 4, 7: 2, 9: 0}
assert [sum(1 for n in odd9 if n % 10 == e) for e in (1, 3, 5, 7, 9)] == [36, 21, 10, 3, 0]
assert 36 + 21 + 10 + 3 + 0 == 70
lead0 = [n for n in range(0, 10000) if n % 2 == 0 and ds(n) == 9]     # 0000..9999 as 4 slots, first may be 0
assert len(lead0) == 125                                                  # 125: first digit may be 0
assert 0 + 3 + 6 + 0 == 9 and 360 < 1000 and 360 % 2 == 0                 # "0360 is just 360: three digits"
assert 125 - 95 == 30
all9 = [n for n in four if ds(n) == 9]
assert len(all9) == 165 and 95 + 70 == 165                                # 165: even or odd

# --- Variant: four-digit even numbers, digits add to 6 -> 34
var = [n for n in four if n % 2 == 0 and ds(n) == 6]
vb = {e: sum(1 for n in var if n % 10 == e) for e in (0, 2, 4, 6, 8)}
assert vb == {0: 21, 2: 10, 4: 3, 6: 0, 8: 0}
assert {e: 6 - e for e in (0, 2, 4)} == {0: 6, 2: 4, 4: 2}
assert 6 + 5 + 4 + 3 + 2 + 1 == 21 and 4 + 3 + 2 + 1 == 10 and 2 + 1 == 3
assert 21 + 10 + 3 == 34 == len(var)
assert 34 not in choices
assert ds(3600) == 9 and 3600 % 2 == 0 and 3600 in even9          # thumb example
assert len([b for b in range(9)]) == 9 and 10 - 2 == 8                    # first digit 2: eight ways

print("answer", ans, "variant", len(var), "all checks pass")
