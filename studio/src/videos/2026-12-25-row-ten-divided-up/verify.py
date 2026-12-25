"""Sum of C(10,k)/(k+1): brute force, both solutions, every spoken number, wrong choices, variant, script limits."""
import json, os
from fractions import Fraction as F
from itertools import combinations
from math import comb, prod, factorial

HERE = os.path.dirname(os.path.abspath(__file__))


def subsets(n, k):
    return sum(1 for _ in combinations(range(n), k))


def terms(n):
    return [F(subsets(n, k), k + 1) for k in range(n + 1)]


T = terms(10)
ANS = sum(T)
CHOICES = [F(1024, 11), F(1023, 10), F(2047, 11), F(2048, 11), F(2047, 10)]
assert ANS == F(2047, 11) and CHOICES.index(ANS) == 2 and len(set(CHOICES)) == 5
bank = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json"
if os.path.exists(bank):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-576":
                return o
            o = list(o.values())
        for x in o if isinstance(o, list) else []:
            r = find(x)
            if r:
                return r
    assert find(json.load(open(bank)))["correct_index"] == 2

# Solution 1
row = [comb(10, k) for k in range(11)]
assert row == [1, 10, 45, 120, 210, 252, 210, 120, 45, 10, 1]
for k in range(1, 6):
    assert F(prod(range(10, 10 - k, -1)), factorial(k)) == row[k]
assert T == [1, 5, 15, 30, 42, 42, 30, 15, 5, 1, F(1, 11)]
assert sum(t.denominator == 1 for t in T) == 10
assert sum(T[:5]) == 93 and T[:5] == T[9:4:-1] and 2 * 93 == 186 and 186 * 11 == 2046

# Solution 2: (team, captain) pairs, counted both ways and by listing
for j in range(1, 12):
    listed = sum(1 for t in combinations(range(11), j) for _ in t)
    assert listed == 11 * comb(10, j - 1) == j * comb(11, j)
    assert T[j - 1] == F(comb(11, j), 11)
assert comb(11, 3) == 165 and 11 * 45 == 165 * 3 == 495 and 45 // 3 == 165 // 11 == 15
assert sum(comb(11, j) for j in range(1, 12)) == 2**11 - 1 == 2047

# Traps
assert sum(row) == 1024 and CHOICES[0] == F(sum(row), 11)
assert CHOICES[3] == F(2**11, 11) and CHOICES[4] == F(2**11 - 1, 10)
assert CHOICES[1] == F(2**10 - 1, 10) == sum(terms(9))

# Variant
V = terms(7)
assert V == [1, F(7, 2), 7, F(35, 4), 7, F(7, 2), 1, F(1, 8)]
assert sum(V) == F(2**8 - 1, 8) == F(255, 8) and sum(t.denominator > 1 for t in V) == 4

# Script and packaging
sc = json.load(open(os.path.join(HERE, "narration.json")))["scenes"]
lines = [l for s in sc for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 105, (len(lines), max(lines, key=len))
assert lines.count("Hi, I'm Vantee.") == 1 and sum("Vantee" in l for l in lines) == 1
meta = json.load(open(os.path.join(HERE, "../../../../videos", os.path.basename(HERE), "meta.json")))
assert len(meta["title"]) <= 60 and "\n0:00 " in meta["description"]
print("ok", ANS, "variant", sum(V), "lines", len(lines), "longest", max(map(len, lines)), "title", len(meta["title"]))
