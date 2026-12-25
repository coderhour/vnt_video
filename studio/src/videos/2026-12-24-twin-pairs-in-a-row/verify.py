"""Verify 2026-12-24-twin-pairs-in-a-row (amc_practice_amc8_counting_template:c1-212).
Three pairs of twins in a row, nobody beside their own twin. Answer 240 (choice C). Variant: one extra friend -> 1968.
Letters: A/a = Ann/Amy, B/b = Ben/Bob, C/c = Cal/Cam, D = Dan."""
from collections import Counter
from itertools import combinations, permutations
from math import factorial as F

CHOICES, CORRECT = [144, 192, 240, 288, 480], 2
def touch(t): return {x.upper() for x, y in zip(t, t[1:]) if x != y and x.upper() == y.upper()}


def ie(kids):
    pool = [(t, touch(t)) for t in permutations(kids)]
    g = {k: {p: sum(set(p) <= s for _, s in pool) for p in combinations("ABC", k)} for k in range(4)}
    return {"".join(t) for t, s in pool if not s}, [set(g[k].values()) for k in range(4)], [sum(g[k].values()) for k in range(4)]


GOOD, each, tot = ie("AaBbCc")
ANS = len(GOOD)
assert ANS == 240 == CHOICES[CORRECT]

# ---- Solution 1
assert each == [{720}, {240}, {96}, {48}] and tot == [720, 720, 288, 48]
assert F(6) == 720 and F(5) == 120 and 120 * 2 == 240 and 120 * 2 * 3 == 720
assert F(4) == 24 and 24 * 2 * 2 == 96 and 3 * 96 == 288
assert F(3) == 6 and 6 * 2 * 2 * 2 == 48
assert 720 - 720 + 288 - 48 == ANS
assert [len(list(combinations("ABC", k))) for k in (1, 2)] == [3, 3]   # all three glued: -3, +3

# ---- Solution 2
starts = Counter(t[:2] for t in GOOD)
assert len({s[0] for s in starts}) == 6 and len(starts) == 6 * 4 and set(starts.values()) == {10}
fin = [t[2:] for t in GOOD if t[:2] == "AB"]
third = Counter(f[0] for f in fin)
assert third == {"a": 2, "C": 4, "c": 4}                     # Amy, Cal or Cam; never Bob
assert {f[1:] for f in fin if f[0] == "a"} == {"Cbc", "cbC"}
cal = [f for f in fin if f[0] == "C"]
assert Counter(f[1] for f in cal) == {"a": 2, "b": 2}
for x in "ab":
    y, z = set("abc") - {x}
    assert len({x.upper(), y.upper(), z.upper()}) == 3       # neither of the last two can be beside a twin
assert 2 + 4 + 4 == 10 and 6 * 4 * 10 == ANS

# ---- Traps
assert 720 - 240 == CHOICES[4]
assert 720 - 720 + 288 == CHOICES[3]
assert 288 - 96 == CHOICES[1]
assert 288 - 3 * 48 == CHOICES[0]

# ---- Variant: + Dan
VG, ve, vt = ie("AaBbCcD")
assert vt == [5040, 4320, 1440, 192]
assert 7 * F(6) == 7 * 720 == 5040 and 720 * 2 * 3 == 4320 and 120 * 4 * 3 == 1440 and 24 * 8 == 192
assert ve == [{5040}, {F(6) * 2}, {F(5) * 4}, {F(4) * 8}]
assert len(VG) == 5040 - 4320 + 1440 - 192 == 1968
print("answer", ANS, "(C); variant", len(VG), "; all checks pass")
