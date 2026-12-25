"""Verify amc_practice_amc8_mock_test_template:c2-275: four-digit numbers with only odd digits and digit sum 12."""
import json
from collections import Counter
from itertools import combinations, permutations, product
from math import comb

d = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json"))
q = next(x for x in (d if isinstance(d, list) else d["questions"]) if x["id"] == "c2-275")
CH = [int(c.strip("\\()")) for c in q["choices"]]
assert CH == [20, 35, 56, 70, 84]

def hits(n, s):
    return [m for m in range(10 ** (n - 1), 10 ** n) if all(int(c) % 2 for c in str(m)) and sum(map(int, str(m))) == s]
H = hits(4, 12)
assert len(H) == 35 == CH[q["correct_index"]] and q["correct_index"] == 1
assert 9111 in H and 1911 in H and 5313 in H

# Solution 1: five groups, biggest digit first, and their orders
g = Counter("".join(sorted(str(m), reverse=True)) for m in H)
assert g == {"9111": 4, "7311": 12, "5331": 12, "5511": 6, "3333": 1} and 4 + 12 + 12 + 6 + 1 == 35
def three(s, top): return {t for t in product((9, 7, 5, 3, 1), repeat=3) if sum(t) == s and t[0] >= t[1] >= t[2] and t[0] <= top}
assert three(3, 9) == {(1, 1, 1)} and three(5, 7) == {(3, 1, 1)} and three(7, 5) == {(5, 1, 1), (3, 3, 1)} and three(9, 3) == {(3, 3, 3)}
assert 4 * 3 == 12 and 12 // 2 == 6 == len(set(permutations("5511")))

# Solution 2: candies and dividers
sh = [t for t in product(range(5), repeat=4) if sum(t) == 4]
assert 12 - 4 == 8 and 8 // 2 == 4 and max(map(max, sh)) == 4 and 1 + 2 * 4 == 9
assert sorted(int("".join(str(1 + 2 * k) for k in t)) for t in sh) == H
assert (2, 1, 0, 1) in sh and [1 + 2 * k for k in (2, 1, 0, 1)] == [5, 3, 1, 3]
assert len(list(combinations(range(7), 3))) == 35 and 7 * 6 * 5 == 210 and 3 * 2 * 1 == 6 and 210 // 6 == 35

# Traps
assert comb(6 + 3, 3) == 84 == CH[4] and 12 // 2 == 6            # E: six candies, three dividers
assert comb(4 + 4, 4) == 70 == CH[3]                             # D: four candies, four dividers
assert comb(8, 3) == 56 == CH[2] and 4 + 3 == 7                  # C: three of eight spots
assert comb(3 + 3, 3) == 20 == CH[0]                             # A: three candies, six spots

# Variant: three digits, sum 11
V = hits(3, 11)
assert len(V) == 15 and 11 - 3 == 8 and 8 // 2 == 4 and 6 * 5 == 30 and 30 // 2 == 15 == comb(6, 2)
assert three(3, 1) == {(1, 1, 1)} and 1 + 1 + 1 + 1 == 4 != 12      # biggest digit one: no group
assert len(list(combinations(range(6), 2))) == 15 and max(max(map(int, str(m))) for m in V) == 9
print("ok: 35 (B), variant 15", dict(g), V)
