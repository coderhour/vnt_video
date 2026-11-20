"""Verify 2026-11-19-middle-digit-dip (amc_practice_amc8_number_theory_template:c1-788).

How many three-digit numbers have a middle digit smaller than both the first and the
last digit? Brute force over all 900 numbers, plus every number the narration says
(both solutions, every trap story, the variant).
"""
import json
import pathlib
from itertools import combinations, permutations

BANK = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")
CHOICES = [204, 240, 285, 330, 405]


def bank_question():
    data = json.loads(BANK.read_text())
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    for q in qs:
        if q.get("id") == "c1-788":
            return q
    raise SystemExit("question c1-788 not found")


NUMS = [(n // 100, n // 10 % 10, n % 10) for n in range(100, 1000)]


def count(cond):
    return sum(1 for a, b, c in NUMS if cond(a, b, c))


def dip(a, b, c):
    return b < a and b < c


q = bank_question()
assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES, q["choices"]

# --- brute force -----------------------------------------------------------
ans = count(dip)
assert ans == 285 == CHOICES[q["correct_index"]], (ans, q["correct_index"])
print("answer:", ans, "-> choice", "ABCDE"[q["correct_index"]])

# --- asked: examples --------------------------------------------------------
digits = lambda n: (n // 100, n // 10 % 10, n % 10)
assert dip(*digits(527))          # 2 < 5 and 2 < 7
assert not dip(*digits(572))      # middle 7 is the biggest
assert not dip(*digits(446))      # tie: 4 is not smaller than 4
for ex in (527, 572, 446, 725, 414, 989):
    assert ex not in CHOICES

# --- Solution 1: sort by the middle digit -----------------------------------
groups = {}
for m in range(10):
    first = [a for a in range(1, 10) if a > m]
    last = [c for c in range(0, 10) if c > m]
    assert len(first) == len(last) == max(9 - m, 0)   # zero never beats the middle
    assert 0 not in last                              # so the last digit's zero never helps
    groups[m] = count(lambda a, b, c, m=m: b == m and dip(a, b, c))
    assert groups[m] == len(first) * len(last)
assert groups[0] == 9 * 9 == 81
assert groups[1] == 8 * 8 == 64
assert groups[2] == 7 * 7 == 49
assert [groups[m] for m in range(3, 8)] == [36, 25, 16, 9, 4]
assert groups[8] == 1 and [n for n in range(100, 1000) if digits(n)[1] == 8 and dip(*digits(n))] == [989]
assert groups[9] == 0
squares = [groups[m] for m in range(9)]
assert squares == [81, 64, 49, 36, 25, 16, 9, 4, 1]
# pairing trick
assert 81 + 9 == 90 and 64 + 16 == 80 and 49 + 1 == 50 and 36 + 4 == 40
assert 90 + 80 + 50 + 40 + 25 == 285 == sum(squares)
# running total top-down never hits a choice value before the reveal
run, partials = 0, []
for s in squares:
    run += s
    partials.append(run)
assert not set(partials[:-1]) & set(CHOICES), partials
# (bottom-up WOULD pass 204, so never add from the small end on screen)
run, up = 0, []
for s in reversed(squares):
    run += s
    up.append(run)
assert 204 in up

# --- Solution 2: pick the digits first --------------------------------------
# Case 1: three different digits. Smallest goes in the middle, other two either way.
triples = list(combinations(range(10), 3))
assert 10 * 9 * 8 == 720 and 3 * 2 * 1 == 6 and 720 // 6 == 120 == len(triples)
made = set()
for t in triples:
    lo, x, y = sorted(t)
    made |= {100 * x + 10 * lo + y, 100 * y + 10 * lo + x}
    assert x != 0 and y != 0            # zero is the smallest if present, never in front
assert len(made) == 240 == 120 * 2
assert made == {100*a + 10*b + c for a, b, c in NUMS if dip(a, b, c) and a != c}
assert 527 in made and 725 in made
# Case 2: first = last. Pick two different digits; smaller in the middle.
pairs = list(combinations(range(10), 2))
assert 10 * 9 == 90 and 90 // 2 == 45 == len(pairs)
made2 = {100 * hi + 10 * lo + hi for lo, hi in pairs}
assert len(made2) == 45 and 414 in made2
assert made2 == {100*a + 10*b + c for a, b, c in NUMS if dip(a, b, c) and a == c}
assert 240 + 45 == 285

# --- traps (literal stories, brute force) -----------------------------------
# A 204: skip middle zero.
A = count(lambda a, b, c: dip(a, b, c) and b != 0)
assert A == 204 == 285 - 81
# B 240: insist all three digits are different (misses 45 like 414).
B = count(lambda a, b, c: dip(a, b, c) and len({a, b, c}) == 3)
assert B == 240 == 285 - 45
# D 330: give the last digit one extra choice, zero ("it's allowed at the end").
D = count(lambda a, b, c: b < a and (b < c or c == 0))
assert D == 330
assert [sum(1 for c in range(10) if c > m or c == 0) for m in (0, 1)] == [10, 9]
assert sum((9 - m) * (10 - m) for m in range(9)) == 330
assert 9 * 10 == 90 and 8 * 9 == 72
assert (1 * 2) == 2   # last term on screen: 1 x 2
# E 405: middle only has to beat the last digit; first digit free (9 choices).
E = count(lambda a, b, c: b < c)
assert E == 405 == 9 * 45 and sum(range(1, 10)) == 45
assert sorted([A, B, ans, D, E]) == CHOICES

# --- variant: ties allowed (middle <= both ends) ----------------------------
V = count(lambda a, b, c: b <= a and b <= c)
assert V == 375
assert V not in CHOICES
v0 = count(lambda a, b, c: b == 0 and b <= a and b <= c)
assert v0 == 9 * 10 == 90                 # first 1..9, last 0..9
assert count(lambda a, b, c: b == 1 and b <= a and b <= c) == 9 * 9 == 81
assert count(lambda a, b, c: b == 2 and b <= a and b <= c) == 8 * 8 == 64
rest = count(lambda a, b, c: b >= 1 and b <= a and b <= c)
assert rest == 285 == sum((10 - m) ** 2 for m in range(1, 10))
assert 90 + 285 == 375
# the variant answer must not appear anywhere before its pause
EARLY = {204, 240, 285, 330, 405, 81, 64, 49, 36, 25, 16, 9, 4, 1, 90, 80, 50, 40,
         720, 6, 120, 45, 72, 2, 10, 527, 572, 446, 725, 414, 989}
assert 375 not in EARLY

print("solution 1 groups:", squares, "sum", sum(squares))
print("solution 2: 120 x 2 =", 240, "+ 45 =", 285)
print("traps: A", A, "B", B, "D", D, "E", E)
print("variant (ties allowed):", V)
print("all checks pass")
