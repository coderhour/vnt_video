"""Verify 2026-11-17-lights-blink-42 (amc_practice_amc8_number_theory_template:c1-382).

Red blinks every a s, blue every b s, whole numbers, 1 < a < b. Both blink at 0, next together at 42.
From 1 s to 42 s red blinks 4 more times than blue. Find a + b.
"""
import json
from math import gcd
from pathlib import Path

CHOICES = [13, 17, 20, 23, 27]
CORRECT_INDEX = 2


def first_meet(a, b):
    """First time t > 0 both blink (by brute force, not by lcm)."""
    t = 1
    while t % a or t % b:
        t += 1
    return t


def blinks(p, T):
    """Blinks of a period-p light from 1 s to T s (by brute force)."""
    return sum(1 for t in range(1, T + 1) if t % p == 0)


def solve(T, gap):
    return [(a, b) for a in range(2, T + 1) for b in range(a + 1, T + 1)
            if first_meet(a, b) == T and blinks(a, T) - blinks(b, T) == gap]


# --- main answer -------------------------------------------------------------
sols = solve(42, 4)
assert sols == [(6, 14)], sols
assert CHOICES.index(6 + 14) == CORRECT_INDEX
try:  # cross-check against the bank file when it's there
    bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
    qs = bank["questions"] if isinstance(bank, dict) else bank
    q = next(q for q in qs if q.get("id") == "c1-382")
    assert q["correct_index"] == CORRECT_INDEX
    print("bank correct_index matches:", CORRECT_INDEX)
except (FileNotFoundError, StopIteration, KeyError, TypeError) as e:
    print("bank cross-check skipped:", repr(e))
print("answer: a, b =", sols[0], "-> a + b =", sum(sols[0]), "choice C")

# --- solution 1: try each red period -----------------------------------------
div42 = [d for d in range(1, 43) if 42 % d == 0]
assert div42 == [1, 2, 3, 6, 7, 14, 21, 42]
assert [(d, 42 // d) for d in div42[:4]] == [(1, 42), (2, 21), (3, 14), (6, 7)]  # factor pairs said
assert blinks(6, 42) == 7
red_tries = {}
for a in [2, 3, 6, 7, 14, 21]:
    r = blinks(a, 42)
    s = r - 4
    b = 42 // s if s > 0 and 42 % s == 0 else None
    red_tries[a] = (r, s, b)
assert red_tries[2] == (21, 17, None)   # 17 doesn't go into 42
assert red_tries[3] == (14, 10, None)   # 10 doesn't go into 42
assert red_tries[6] == (7, 3, 14)
assert red_tries[7] == (6, 2, 21)
assert red_tries[14] == (3, -1, None)
assert red_tries[21] == (2, -2, None)   # "twenty-one is even worse"
# both candidate pairs, then the meeting check
assert first_meet(7, 21) == 21 and 21 == 3 * 7          # too early
assert [t for t in range(1, 43) if t % 6 == 0] == [6, 12, 18, 24, 30, 36, 42]
assert [t for t in range(1, 43) if t % 14 == 0] == [14, 28, 42]
assert first_meet(6, 14) == 42
# divisors-only search (no meeting check) finds exactly the true pair + the 7/21 decoy
assert [(a, b) for a in div42[1:] for b in div42[1:]
        if a < b and blinks(a, 42) - blinks(b, 42) == 4] == [(6, 14), (7, 21)]

# --- solution 2: work from the counts ----------------------------------------
for a in div42[1:]:
    assert blinks(a, 42) * a == 42                       # count x period = 42
counts = sorted(42 // a for a in div42[1:])
assert counts == [1, 2, 3, 6, 7, 14, 21]
gap4 = [(r, s) for r in counts for s in counts if r - s == 4]
assert gap4 == [(6, 2), (7, 3)], gap4                    # "that's all"
assert blinks(7, 21) == 3 and blinks(21, 21) == 1        # halfway, at 21 s
# rule: if k > 1 divides both counts r, s (periods 42/r, 42/s) they meet at 42/k < 42;
# in fact first meeting = 42 / (biggest number dividing both counts), for every pair
for r in counts:
    for s in counts:
        if r > s:
            assert first_meet(42 // r, 42 // s) == 42 // gcd(r, s)
assert gcd(7, 3) == 1 and gcd(6, 2) == 2
assert (42 // 7, 42 // 3) == (6, 14) and 6 + 14 == 20

# --- traps -------------------------------------------------------------------
def trap(a, b):
    return dict(sum=a + b, product=a * b, meet=first_meet(a, b), gap=blinks(a, 42) - blinks(b, 42))

assert trap(6, 7) == dict(sum=13, product=42, meet=42, gap=1)      # A
assert (blinks(6, 42), blinks(7, 42)) == (7, 6)
assert trap(3, 14) == dict(sum=17, product=42, meet=42, gap=11)    # B
assert (blinks(3, 42), blinks(14, 42)) == (14, 3)
assert trap(2, 21) == dict(sum=23, product=42, meet=42, gap=19)    # D
assert (blinks(2, 42), blinks(21, 42)) == (21, 2)
assert 6 * 14 == 84 and first_meet(6, 14) == 42                    # answer breaks "multiply"
# "first meeting is the product only when no number > 1 divides both periods"
for a in range(2, 60):
    for b in range(a + 1, 60):
        assert (first_meet(a, b) == a * b) == (gcd(a, b) == 1)
assert trap(6, 21) == dict(sum=27, product=126, meet=42, gap=5)    # E
assert (blinks(6, 42), blinks(21, 42)) == (7, 2)
assert [t for t in (21, 42) if t % 6 == 0] == [42]                 # 21 not a multiple of 6
# every wrong choice is a real pair meeting first at 42; each has the wrong gap
for c, pair in {13: (6, 7), 17: (3, 14), 23: (2, 21), 27: (6, 21)}.items():
    assert c in CHOICES and sum(pair) == c and first_meet(*pair) == 42 and trap(*pair)["gap"] != 4
# counting time 0 too would add 1 to both counts: the gap doesn't change
for a, b in [(6, 14), (6, 7), (7, 21)]:
    assert (blinks(a, 42) + 1) - (blinks(b, 42) + 1) == blinks(a, 42) - blinks(b, 42)

# --- variant: next together at 30 s, red blinks 3 more ----------------------
vs = solve(30, 3)
assert vs == [(6, 15)], vs
div30 = [d for d in range(1, 31) if 30 % d == 0]
vcounts = sorted(30 // a for a in div30[1:])
assert vcounts == [1, 2, 3, 5, 6, 10, 15]
assert [(r, s) for r in vcounts for s in vcounts if r - s == 3] == [(5, 2), (6, 3)]
assert (30 // 6, 30 // 3) == (5, 10) and first_meet(5, 10) == 10 and gcd(6, 3) == 3
assert (30 // 5, 30 // 2) == (6, 15) and gcd(5, 2) == 1
assert 15 % 6 != 0 and 30 % 6 == 0 and first_meet(6, 15) == 30
assert (blinks(6, 30), blinks(15, 30)) == (5, 2)
assert 6 + 15 == 21
print("variant: a, b =", vs[0], "-> a + b =", sum(vs[0]))
print("all checks passed")
