"""Checks every number in narration.json / brief.md for c1-932."""
import json
from fractions import Fraction as F
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent


def stops(x):  # long division: does the remainder reach 0?
    r, seen = x.numerator % x.denominator, set()
    while r and r not in seen:
        seen.add(r)
        r = r * 10 % x.denominator
    return r == 0


def nums(top):
    return {F(a, b) for b in range(2, top + 1) for a in range(1, b) if stops(F(a, b))}


def per_bottom(s):
    return {b: sum(x.denominator == b for x in s) for b in sorted({x.denominator for x in s})}


def ruler(n):
    return {F(k, n) for k in range(1, n)}


s30 = nums(30)
B = per_bottom(s30)
assert B == {2: 1, 4: 2, 5: 4, 8: 4, 10: 4, 16: 8, 20: 8, 25: 20} and len(s30) == 51
assert [a for a in range(1, 10) if gcd(a, 10) == 1] == [1, 3, 7, 9]
assert [a for a in range(1, 20, 2) if gcd(a, 20) > 1] == [5, 15]
assert [a for a in range(1, 25) if gcd(a, 25) > 1] == [5, 10, 15, 20]
assert 1 + 2 + 4 + 8 == 15 and 4 + 4 + 8 == 16 and 15 + 16 + 20 == 51
assert F(3 * 125, 8 * 125) == F(375, 1000) and not stops(F(1, 3))

# Solution 2
r16, r20, r25 = ruler(16), ruler(20), ruler(25)
assert r16 | r20 | r25 == s30 and [len(r) for r in (r16, r20, r25)] == [15, 19, 24]
assert r16 & r20 == ruler(4) and r20 & r25 == ruler(5) and not r16 & r25
assert 15 + 19 + 24 == 58 and 58 - 3 - 4 == 51

# wrong choices
assert 51 - B[25] == 31 and 51 - B[16] == 43
assert [b - 1 for b in B] == [1, 3, 4, 7, 9, 15, 19, 24] and sum(b - 1 for b in B) == 82
assert sum(F(a, b) == F(1, 2) for b in B for a in range(1, b)) == 6

# variant: b <= 40
B40 = per_bottom(nums(40))
assert len(nums(40)) == 83 and {b: n for b, n in B40.items() if b > 30} == {32: 16, 40: 16}
assert [a for a in range(1, 40, 2) if gcd(a, 40) > 1] == [5, 15, 25, 35]
assert len(ruler(32) | ruler(40) | r25) == 83

# thumb tiles
assert [stops(F(*t)) for t in ((3, 8), (5, 12), (7, 25), (6, 30))] == [True, False, True, True]

bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json"))
q = next(q for q in (bank if isinstance(bank, list) else bank["questions"]) if q["id"] == "c1-932")
assert [int(c.strip("\\()")) for c in q["choices"]] == [31, 43, 51, 58, 82] and q["correct_index"] == 2

lines = [l for s in json.loads((HERE / "narration.json").read_text())["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, [l for l in lines if len(l) > 100]
print("ok:", len(lines), "lines; answer", len(s30), "; variant", len(nums(40)))
