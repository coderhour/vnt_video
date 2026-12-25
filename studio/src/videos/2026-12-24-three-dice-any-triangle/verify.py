"""Verify amc_practice_amc8_counting_template:c1-954 and every number the narration says."""
from itertools import product, permutations, combinations_with_replacement as cwr
from fractions import Fraction as F

def tri(r): return 2 * max(r) < sum(r)      # strict: flat does not count
def flat(r): return 2 * max(r) == sum(r)
def pairs(c, n=6): return sum(a + b <= c for a in range(1, n + 1) for b in range(1, n + 1))

rolls = list(product(range(1, 7), repeat=3))
good = sum(map(tri, rolls))
CHOICES = [F(1, 3), F(1, 2), F(37, 72), F(17, 28), F(13, 18)]
assert len(rolls) == 216 and good == 111 and F(good, 216) == CHOICES[2]  # correct_index 2 = C
assert (111 // 3, 216 // 3) == (37, 72)
# bank explanation: good rolls by largest side
assert [sum(tri(r) and max(r) == m for r in rolls) for m in range(1, 7)] == [1, 4, 10, 19, 31, 46]
# rule examples
assert tri((3, 4, 6)) and tri((2, 3, 4)) and flat((2, 3, 5)) and flat((1, 3, 4))
# the bank itself
import json
from pathlib import Path
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-954": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
q = find(json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_counting_template.json").read_text()))
assert q["correct_index"] == 2
assert q["choices"] == [f"\\(\\frac{{{c.numerator}}}{{{c.denominator}}}\\)" for c in CHOICES]
# shapes
shapes = list(cwr(range(1, 7), 3))
kind = {k: [s for s in shapes if len(set(s)) == k] for k in (1, 2, 3)}
assert [len(kind[k]) for k in (1, 2, 3)] == [6, 30, 20] and len(shapes) == 56
assert [sum(map(tri, kind[k])) for k in (1, 2, 3)] == [6, 21, 7]
fails = {}
for p, q in permutations(range(1, 7), 2):
    assert tri((p, p, q)) == (q < 2 * p)     # smaller always works; bigger fails once q >= 2p
    if not tri((p, p, q)): fails.setdefault(p, []).append(q)
assert fails == {1: [2, 3, 4, 5, 6], 2: [4, 5, 6], 3: [6]} and 5 + 3 + 1 == 9 and 30 - 9 == 21
assert ["".join(map(str, s)) for s in kind[2] if tri(s) and s[0] == s[1]] == ['223', '334', '335', '445', '446', '556']
assert ["".join(map(str, s)) for s in kind[3] if tri(s)] == ['234', '245', '256', '345', '346', '356', '456']
assert [sum(s[2] == m for s in kind[3]) for m in (3, 4, 5, 6)] == [1, 3, 6, 10]
# weights
ways = lambda s: len(set(permutations(s)))
assert (ways((5, 5, 5)), ways((2, 2, 3)), ways((2, 3, 4))) == (1, 3, 6)
assert 6 + 21 + 7 == 34 and (6 * 1, 21 * 3, 7 * 6) == (6, 63, 42) and 6 + 63 + 42 == 111
# solution 2
assert [sum(a + b == s for a in range(1, 7) for b in range(1, 7)) for s in range(2, 7)] == [1, 2, 3, 4, 5]
assert [pairs(c) for c in (6, 5, 4, 3, 2)] == [15, 10, 6, 3, 1] and 1 + 2 + 3 + 4 == 10 and 15 + 10 + 6 + 3 + 1 == 35
bad = [r for r in rolls if not tri(r)]
assert all(sum(r[i] >= sum(r) - r[i] for i in range(3)) == 1 for r in bad)  # exactly one "big" die
assert len(bad) == 3 * 35 == 105 and 216 - 105 == 111
assert pairs(1) == 0   # a big one never fails, so the list 15, 10, 6, 3, 1 is complete
# traps, as spoken
assert F(34, 56) == CHOICES[3]                                   # D: shapes
nflat = sum(map(flat, rolls))
assert nflat == 45 and F(111 + nflat, 216) == CHOICES[4]         # E: flat counted
assert CHOICES[1] * 216 == 108 == 111 - 3                        # B
assert CHOICES[0] * 216 == 72 < 111                              # A
# variant: three four-sided dice
r4 = list(product(range(1, 5), repeat=3))
assert len(r4) == 64 and [pairs(c, 4) for c in (4, 3, 2)] == [6, 3, 1]
assert 3 * 10 == 30 and sum(map(tri, r4)) == 34 == 64 - 30
assert F(34, 64) == F(17, 32) and F(17, 32) not in CHOICES
print("all checks pass: answer 37/72 (C), variant 17/32")
