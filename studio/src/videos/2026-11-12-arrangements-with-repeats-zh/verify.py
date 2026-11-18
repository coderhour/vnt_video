"""Verify every number in the Arrangements with repeats video and its short (run: python3 verify.py)."""
from itertools import permutations, product
from math import factorial as f, comb, prod
from collections import Counter


def words(s):
    """All distinct arrangements of the letters of s (brute force)."""
    return set(permutations(s))


def formula(s):
    return f(len(s)) // prod(f(c) for c in Counter(s).values())


# --- Hook (own): HORSE vs BANANA ---
assert len(words("HORSE")) == 120 == f(5) == 5 * 4 * 3 * 2 * 1
assert len(words("BANANA")) == 60 and 60 * 2 == 120     # one more letter, HALF as many

# --- What it says (own): TOOT has exactly 6 different words, not 4! = 24 ---
toot = {"".join(w) for w in words("TOOT")}
assert toot == {"TOOT", "TTOO", "OOTT", "OTTO", "TOTO", "OTOT"} and f(4) == 24
assert formula("TOOT") == 6 and f(4) // (f(2) * f(2)) == 24 // 4 == 6
assert f(1) == 1                                         # a single letter changes nothing
# formula == brute force for many words (single letters included)
for w in ["LEVEL", "PAPAYA", "BANANA", "MISSISSIPPI"[:8], "AABBC", "ABCDE", "GOOGOL", "TOOT", "AAAABBB"]:
    assert formula(w) == len(words(w)), w

# --- Proof 1 (TOOT with name tags) ---
tagged = list(permutations(["T1", "O1", "O2", "T2"]))
assert len(tagged) == 24
plain = Counter("".join(t[0] for t in w) for w in tagged)
assert set(plain) == toot and all(v == 4 for v in plain.values())   # every word exactly 4 tagged lists
assert 2 * 2 == 4 and 24 // 4 == 6
# the 4 tagged versions of T O O T (shown on screen)
assert sorted(w for w in tagged if "".join(t[0] for t in w) == "TOOT") == sorted([
    ("T1", "O1", "O2", "T2"), ("T1", "O2", "O1", "T2"), ("T2", "O1", "O2", "T1"), ("T2", "O2", "O1", "T1")])

# --- Proof 2 (BANANA with tags) ---
tagged = list(permutations(["B", "A1", "N1", "A2", "N2", "A3"]))
assert len(tagged) == 720 == f(6)
plain = Counter("".join(t[0] for t in w) for w in tagged)
assert len(plain) == 60 and all(v == 12 for v in plain.values())
assert f(3) == 6 and f(2) == 2 and 6 * 2 == 12 and 720 // 12 == 60
assert f(6) // (f(3) * f(2)) == 60
assert 120 // 60 == 2                                    # HORSE has twice as many

# --- Example 1 (bank amc_practice_amc10_mock_test_template:c5-025, d1; choices hidden): LEVEL ---
assert len(words("LEVEL")) == 30
assert f(5) == 120 and f(2) * f(2) == 4 and 120 // 4 == 30
tl = Counter("".join(t[0] for t in w) for w in permutations(["L1", "E1", "V", "E2", "L2"]))
assert all(v == 4 for v in tl.values())                 # 120 counts every word 4 times

# --- Example 2 (bank amc_practice_amc10_counting_template:c5-023, d3): 4-digit numbers, digit product 24 ---
nums = [n for n in range(1000, 10000) if prod(int(d) for d in str(n)) == 24]
assert len(nums) == 64
sets = Counter(tuple(sorted(str(n))) for n in nums)
assert set(sets) == {tuple("1138"), tuple("1146"), tuple("1226"), tuple("1234"), tuple("2223")}
assert sets[tuple("1138")] == sets[tuple("1146")] == sets[tuple("1226")] == 12 == f(4) // f(2)
assert sets[tuple("1234")] == 24 == f(4) and sets[tuple("2223")] == 4 == f(4) // f(3)
assert 24 == 2 * 2 * 2 * 3
# case list: three 1s -> need digit 24 (too big); two 1s -> 3*8, 4*6 (2*12 no); one 1 -> {2,2,6},{2,3,4}; no 1s -> 2,2,2,3
assert [(a, 24 // a) for a in range(2, 10) if 24 % a == 0 and a <= 24 // a <= 9] == [(3, 8), (4, 6)]
assert sorted(t for t in product(range(2, 10), repeat=3) if prod(t) == 24 and list(t) == sorted(t)) == [(2, 2, 6), (2, 3, 4)]
assert sorted(t for t in product(range(2, 10), repeat=4) if prod(t) == 24 and list(t) == sorted(t)) == [(2, 2, 2, 3)]
assert 12 * 3 == 36 and 36 + 24 + 4 == 64
choices2 = [52, 60, 64, 72, 76]
assert choices2[2] == 64
assert 64 - 4 == 60                       # 60: miss {2,2,2,3}
assert 64 - 12 == 52                      # 52: miss one of the twelve-sets
assert f(4) // f(2) == 12 and 36 + 24 + 12 == 72   # 72: divide 2,2,2,3 by 2! instead of 3!
assert 64 + f(4) // f(2) == 76            # 76: add the fake set {1,1,2,12} (12 orders); 12 isn't a digit

# --- Example 3 (bank amc_practice_amc10_counting_template:c1-182, d3, reviewed score 4.45): PAPAYA position ---
lst = sorted("".join(w) for w in words("PAPAYA"))
assert len(lst) == 60 and lst.index("PAPAYA") + 1 == 38
before = lst[:lst.index("PAPAYA")]
assert len(before) == 37
assert sum(w[0] == "A" for w in before) == 30 == f(5) // (f(2) * f(2))      # A + arrange A,A,P,P,Y
assert sum(w.startswith("PAA") for w in before) == 6 == f(3)                # PAA + arrange A,P,Y (all different)
assert [w for w in before if w.startswith("PAP")] == ["PAPAAY"]             # the one word just before
assert len(before) == 30 + 6 + 1
assert not any(w.startswith("PA") is False and w[0] == "P" for w in before)  # no P-word with 2nd letter < A
choices3 = [32, 37, 38, 44, 68]
assert choices3[2] == 38
assert 30 + 6 + 1 == 37                  # 37: the count BEFORE it
assert 30 + 1 + 1 == 32                  # 32: skip the PAA words
assert 30 + 6 + 6 + 1 + 1 == 44          # 44: count the PAA words twice
assert f(5) // f(2) == 60 and 60 + 6 + 1 + 1 == 68   # 68: forget the P's repeat in the A-words

# --- Traps ---
assert 720 // 3 // 2 == 120 and 120 != 60       # trap 1: divide by 3 and 2, not 3! and 2!
assert f(3) == 6 and len(set(permutations("ABC"))) == 6
assert 720 // (6 + 2) == 90 and 90 != 60        # trap 2: adding the factorials
assert 6 * 2 == 12
# trap 3 (own): rearrange the digits of 2026 into 4-digit numbers
arr = {"".join(w) for w in words("2026")}
assert len(arr) == 12 == f(4) // f(2)
zero_first = {w for w in arr if w[0] == "0"}
assert len(zero_first) == 3 == f(3) // f(2)     # 0 + arrange 2,2,6
valid = arr - zero_first
assert len(valid) == 9 == 12 - 3
assert len({n for n in range(1000, 10000) if sorted(str(n)) == sorted("2026")}) == 9

# --- Pro tip: two kinds of letters -> a choose ---
assert len(words("AAAABBB")) == 35 == f(7) // (f(4) * f(3)) == comb(7, 3)
for a in range(0, 8):
    for b in range(0, 8 - a):
        assert f(a + b) // (f(a) * f(b)) == comb(a + b, b)

# --- Short: only long-video numbers (HORSE 120, BANANA 720 / 12 = 60, LEVEL 120 / 4 = 30) ---
assert f(5) == 120 and f(6) // 12 == 60 and 120 // 4 == 30

print("all checks pass")
