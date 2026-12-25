"""Verify 2026-12-24-nine-cards-by-three (amc_practice_amc8_mock_test_template:c2-368): 5/14, choice B."""
import json
from fractions import Fraction as F
from itertools import combinations, combinations_with_replacement, permutations
from pathlib import Path

CARDS = range(1, 10)
sets = list(combinations(CARDS, 3))
good = [s for s in sets if sum(s) % 3 == 0]
ans = F(len(good), len(sets))
b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c2-368")
choices = [F(1, 3), F(5, 14), F(3, 8), F(2, 5), F(1, 2)]
assert q["choices"] == [r"\(\frac{%d}{%d}\)" % (c.numerator, c.denominator) for c in choices]
assert q["correct_index"] == 1 and choices[1] == ans == F(5, 14) and choices.count(ans) == 1

# asked
assert 2 + 4 + 9 == 15 and 15 % 3 == 0 and 1 + 2 + 4 == 7 and 7 % 3
# solution 1
assert 9 * 8 * 7 == 504 == len(list(permutations(CARDS, 3))) and 3 * 2 * 1 == 6 and 504 // 6 == 84 == len(sets)
rem = lambda s: tuple(sorted(c % 3 for c in s))
assert {r: [c for c in CARDS if c % 3 == r] for r in range(3)} == {0: [3, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}
assert all((sum(s) % 3 == 0) == (sum(rem(s)) % 3 == 0) for s in sets)
assert {sum(rem(s)) for s in sets} == set(range(7))
assert {rem(s) for s in good} == {(0, 0, 0), (2, 2, 2), (1, 1, 1), (0, 1, 2)}
same = [s for s in good if len(set(rem(s))) == 1]
each = [s for s in good if len(set(rem(s))) == 3]
assert len(same) == 3 and len(each) == 27 == 3 * 3 * 3 and len(good) == 30
assert (30 // 6, 84 // 6) == (5, 14) and 30 % 6 == 84 % 6 == 0
# solution 2, first card 4 (and every first card behaves the same)
for a in CARDS:
    o = [p for p in permutations(CARDS, 3) if p[0] == a]
    m = [p for p in o if p[1] % 3 == a % 3]
    n = [p for p in o if p[1] % 3 != a % 3]
    assert F(len(m), len(o)) == F(2, 8) and F(len(n), len(o)) == F(6, 8)
    assert F(sum(sum(p) % 3 == 0 for p in m), len(m)) == F(1, 7)
    assert F(sum(sum(p) % 3 == 0 for p in n), len(n)) == F(3, 7)
assert [c for c in CARDS if c not in (4, 7) and (11 + c) % 3 == 0] == [1]
assert [c for c in CARDS if c not in (4, 5) and (9 + c) % 3 == 0] == [3, 6, 9]
assert F(2, 8) * F(1, 7) == F(2, 56) and F(6, 8) * F(3, 7) == F(18, 56) and F(20, 56) == ans
# traps, as spoken
assert choices[0] * 84 == 28 != 30                     # A
last = [c for c in CARDS if c not in (4, 5) and (4 + 5 + c) % 3 == 0]
assert F(len(last), len(CARDS) - 1) == choices[2] and len(CARDS) - 2 == 7   # C: 3 good last cards, wrongly out of 8
pats = list(combinations_with_replacement(range(3), 3))
assert len(pats) == 10 and sum(sum(p) % 3 == 0 for p in pats) == 4 and choices[3] == F(4, 10)  # D
assert sum(rem(s) == (0, 0, 0) for s in sets) == 1 and sum(rem(s) == (0, 1, 2) for s in sets) == 27
assert 84 - 30 == 54 and choices[4] == F(1, 2)         # E
# variant: cards 1..10
V = range(1, 11)
vs = list(combinations(V, 3))
vg = [s for s in vs if sum(s) % 3 == 0]
assert 10 * 9 * 8 // 6 == 120 == len(vs) and [c for c in V if c % 3 == 1] == [1, 4, 7, 10]
assert sum(len(set(rem(s))) == 3 for s in vg) == 36 == 3 * 4 * 3
assert [sum(rem(s) == (r,) * 3 for s in vg) for r in range(3)] == [1, 4, 1]
assert 36 + 1 + 1 + 4 == 42 == len(vg) and F(42, 120) == F(7, 20) and (42 // 6, 120 // 6) == (7, 20)
print("answer 5/14 (B); variant 7/20: all checks pass")
