"""Verify 2026-12-28-sum-ten-under-ten-thousand (amc_practice_amc10_number_theory_template:c4-050).
Q: How many positive integers less than 10000 have digits that add up to 10 and are divisible by 11?
Choices 30, 36, 42, 45, 66; correct_index 1 (36).
Variant: the same with digit sum 11 -> 16.  Every number the narration states is checked."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
choices = [30, 36, 42, 45, 66]

def four(n): return [int(c) for c in f"{n:04d}"]                # zeros in front, four places
def odd_even(n):
    d = four(n)
    return d[0] + d[2], d[1] + d[3]                             # places 1, 3 and places 2, 4 from the left
def hits(total): return [n for n in range(1, 10000) if n % 11 == 0 and sum(map(int, str(n))) == total]
def pairs(s, lead=0): return [(a, s - a) for a in range(lead, 10) if 0 <= s - a <= 9]

good = hits(10)
assert len(good) == 36 and choices.index(36) == 1

# --- Intro example, zeros in front, the eleven rule
assert 2332 in good and four(2332) == [2, 3, 3, 2] and odd_even(2332) == (5, 5)
assert four(55) == [0, 0, 5, 5] and sum(four(55)) == 10
for n in range(10000):
    o, e = odd_even(n)
    assert (n % 11 == 0) == ((o - e) % 11 == 0) and sum(four(n)) == sum(map(int, str(n)))
assert 10 == 11 - 1 and 100 == 99 + 1 and 1000 == 1001 - 1 and 99 % 11 == 1001 % 11 == 0

# --- Solution 1: 10 = 5 + 5, six pairs each, a 6 x 6 grid
assert [(o, 10 - o) for o in range(11) if (2 * o - 10) % 11 == 0] == [(5, 5)]
assert max(abs(2 * o - 10) for o in range(11)) == 10
assert pairs(5) == [(0, 5), (1, 4), (2, 3), (3, 2), (4, 1), (5, 0)]
grid = [1000 * a + 100 * b + 10 * c + d for a, c in pairs(5) for b, d in pairs(5)]
assert len(set(grid)) == len(grid) == 6 * 6 == 36 and sorted(grid) == good
assert 1243 in grid and odd_even(1243) == (5, 5) and four(1243)[0::2] == [1, 4] and four(1243)[1::2] == [2, 3]

# --- Solution 2: by length
by_len = {k: [n for n in good if len(str(n)) == k] for k in (1, 2, 3, 4)}
assert by_len[1] == [] and by_len[2] == [55]
assert by_len[3] == [154, 253, 352, 451, 550] and all(str(n)[1] == "5" for n in by_len[3])
assert len(pairs(5, lead=1)) == 5 and len(by_len[4]) == 5 * 6 == 30 and 1 + 5 + 30 == 36

# --- Traps (what you'd get if ...)
assert len(by_len[4]) == choices[0]                             # A: only the four-digit numbers
short = [n for n in good if n < 1000]
assert len(short) == 6 and 36 + 6 == choices[2]                 # C: the six short numbers added again
wrong = [n for n in range(1, 10000) if odd_even(n) == (10, 0)]
assert len(wrong) == len(pairs(10)) == 9 and 36 + 9 == choices[3]   # D: odd places add to 10, even places zero
assert all(n % 11 for n in wrong) and wrong[0] == 1090 and wrong[-1] == 9010
assert 36 + 30 == choices[4]                                    # E: the four-digit numbers counted twice

# --- Variant: digit sum 11
var = hits(11)
assert len(var) == 16 and sorted({odd_even(n) for n in var}) == [(0, 11), (11, 0)]
assert pairs(11)[0] == (2, 9) and pairs(11)[-1] == (9, 2) and len(pairs(11)) == 8 and pairs(0) == [(0, 0)]
assert [sum(odd_even(n) == s for n in var) for s in ((11, 0), (0, 11))] == [8, 8] and 8 + 8 == 16
assert 209 in var and 2090 in var                               # brief's example tiles

# --- Script: size, and every caption override belongs to a line
s = json.loads((HERE / "narration.json").read_text())
lines = [t for sc in s["scenes"] for t in sc["lines"]]
assert len(lines) <= 58 and set(s["captions"]) <= set(lines)
print(f"all checks pass: 36, variant 16, {len(lines)} lines")
