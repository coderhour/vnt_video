"""Verify 2026-11-29-ababa-by-72 (amc_practice_amc8_number_theory_template:c1-094).

Run from the project root: python3 studio/src/videos/2026-11-29-ababa-by-72/verify.py
Every number the narration states is checked here, trap stories as spoken.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "../../../../.claude/skills/math-explainer/scripts"))

CHOICES = [9, 12, 15, 17, 18]
CORRECT_INDEX = 2


def num(pat, a, b):
    return int(pat.replace("a", str(a)).replace("b", str(b)))


def all_pairs():
    return [(a, b) for a in range(1, 10) for b in range(10)]


# ---- main answer: brute force (a = b allowed, a != 0) ----
sols = [(a, b) for a, b in all_pairs() if num("ababa", a, b) % 72 == 0]
assert sols == [(6, 9)], sols
assert CHOICES[CORRECT_INDEX] == 6 + 9 == 15
assert num("ababa", 6, 9) == 69696 == 72 * 968

# ---- sol1-split ----
assert 8 * 9 == 72 and 6 * 12 == 72
from math import gcd
assert gcd(8, 9) == 1 and gcd(6, 12) != 1
assert 12 % 6 == 0 and 12 % 12 == 0 and 12 % 72 != 0      # twelve passes both, not a multiple of 72
# for every five-digit n: (n%8==0 and n%9==0) <=> n%72==0
assert all((n % 8 == 0 and n % 9 == 0) == (n % 72 == 0) for n in range(10000, 100000))
# A is even (last digit of an even number)
assert all(a % 2 == 0 for a, b in sols)
EVEN_A = [2, 4, 6, 8]

# ---- sol1-nine ----
for a, b in all_pairs():
    assert sum(int(c) for c in str(num("ababa", a, b))) == 3 * a + 2 * b
assert all((3 * a) % 2 == 0 for a in EVEN_A)
assert 3 * 8 == 24 and 2 * 9 == 18 and 24 + 18 == 42
assert max(3 * a + 2 * b for a in EVEN_A for b in range(10)) == 42
even_mult9 = [t for t in range(0, 43) if t % 9 == 0 and t % 2 == 0 and t > 0]
assert even_mult9 == [18, 36]
assert all(t % 18 == 0 for t in even_mult9)
t18 = [(a, b) for a in EVEN_A for b in range(10) if 3 * a + 2 * b == 18]
t36 = [(a, b) for a in EVEN_A for b in range(10) if 3 * a + 2 * b == 36]
assert t18 == [(2, 6), (4, 3), (6, 0)], t18
assert t36 == [(6, 9), (8, 6)], t36
cands = t18 + t36
assert len(cands) == 5
# same five as "divisible by 9 and even" brute force
assert sorted(cands) == sorted((a, b) for a, b in all_pairs() if num("ababa", a, b) % 18 == 0)

# ---- sol1-eight ----
assert 1000 % 8 == 0
ends = {c: 101 * c[0] + 10 * c[1] for c in cands}
assert sorted(ends.values()) == [262, 434, 606, 696, 868]
for e in (262, 434, 606, 868):
    assert e % 8 != 0
assert 696 == 8 * 87
assert [c for c in cands if ends[c] % 8 == 0] == [(6, 9)]
assert 72 * 968 == 69696

# ---- sol2: eight test first ----
aba8 = [(a, b) for a in EVEN_A for b in range(10) if (101 * a + 10 * b) % 8 == 0]
endings = [101 * a + 10 * b for a, b in aba8]
assert endings == [232, 272, 424, 464, 616, 656, 696, 808, 848, 888], endings
assert len(endings) == 10
# odd a never gives a multiple of 8 (sanity: the ending is odd)
assert not [a for a in range(1, 10, 2) for b in range(10) if (101 * a + 10 * b) % 8 == 0]
sums = {(a, b): 3 * a + 2 * b for a, b in aba8}
assert [k for k, v in sums.items() if v % 9 == 0] == [(6, 9)] and sums[(6, 9)] == 36
assert len(cands) == 5 and len(endings) == 10  # "nine first left five, eight first left ten"

# ---- traps ----
# 9: adding just a + b instead of all digits; with the 8 test -> 27272 uniquely
wrong9 = [(a, b) for a, b in all_pairs() if (a + b) % 9 == 0 and num("ababa", a, b) % 8 == 0]
assert wrong9 == [(2, 7)] and num("ababa", 2, 7) == 27272
assert 272 % 8 == 0 and 2 + 7 == 9
assert sum(map(int, "27272")) == 20 and 20 % 9 != 0
# 12: 84848 passes 8, digit sum 32
assert 84848 % 8 == 0 and 848 % 8 == 0 and 8 + 4 == 12
assert sum(map(int, "84848")) == 32 and 32 % 9 != 0
# 18: skip the eight test -> 99999, multiple of 9, odd
assert 99999 % 9 == 0 and 99999 % 2 == 1 and 9 + 9 == 18
# 17 needs digits 8 and 9
assert [(a, b) for a, b in all_pairs() if a + b == 17] == [(8, 9), (9, 8)]
assert 89898 % 8 != 0 and 898 % 8 != 0 and 98989 % 2 == 1
# every wrong choice really fails
for v in CHOICES:
    if v != 15:
        assert not [(a, b) for a, b in sols if a + b == v]

# ---- variant: aabaa divisible by 72 ----
vs = [(a, b) for a, b in all_pairs() if num("aabaa", a, b) % 72 == 0]
assert vs == [(8, 4)] and num("aabaa", 8, 4) == 88488 and 8 + 4 == 12
for a, b in all_pairs():
    assert sum(map(int, str(num("aabaa", a, b)))) == 4 * a + b
v9 = [(a, b) for a in EVEN_A for b in range(10) if (4 * a + b) % 9 == 0]
assert v9 == [(2, 1), (4, 2), (6, 3), (8, 4)], v9
vend = [100 * b + 10 * a + a for a, b in v9]
assert vend == [122, 244, 366, 488]
assert [e for e in vend if e % 8 == 0] == [488] and 488 == 8 * 61

# ---- narration checks ----
from tts import caption  # noqa: E402

n = json.load(open(os.path.join(HERE, "narration.json")))
lines = [l for s in n["scenes"] for l in s["lines"]]
assert 46 <= len(lines) <= 50, len(lines)
assert sum("Vantee" in l for l in lines) == 1
caps = n.get("captions", {})
for l in lines:
    c = caps.get(l) or caption(l, True)
    assert len(c) <= 95, (len(c), c)
assert not any(l.startswith(("A ", "B ")) for l in lines)
print(f"OK: answer 15 (69696), variant 12 (88488), {len(lines)} lines")
