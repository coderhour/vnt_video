"""Verify amc_practice_amc10_counting_template:c1-496 and every number the narration states.

Question: how many 3-digit numbers have one digit equal to the sum of the other two (like 352, 770)?
Choices 96, 108, 114, 126, 144; correct_index 3 -> 126.
Variant: same rule, every digit 0..7 -> 77.
"""
import json
from collections import Counter
from pathlib import Path

CHOICES = [96, 108, 114, 126, 144]
CORRECT_INDEX = 3

bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_counting_template.json")
if bank.exists():  # the bank still says what this script was written for
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-496":
                return o
            o = list(o.values())
        if isinstance(o, list):
            for x in o:
                if r := find(x):
                    return r
    q = find(json.loads(bank.read_text()))
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES and q["correct_index"] == CORRECT_INDEX


def digits(n):
    return n // 100, n // 10 % 10, n % 10


def rules(n):
    a, b, c = digits(n)
    return (a == b + c, b == a + c, c == a + b)


def types(maxd):
    """good numbers by type of digit set: distinct (no zero), same (y,y,2y), zero (0,z,z)"""
    out = Counter()
    for n in range(100, 1000):
        if max(digits(n)) <= maxd and any(rules(n)):
            d = sorted(digits(n))
            assert d[2] == d[0] + d[1]
            out["zero" if d[0] == 0 else "same" if d[0] == d[1] else "distinct"] += 1
    return out


def partners(maxd):
    """smaller digit -> list of bigger partners, sum at most maxd"""
    return {x: [y for y in range(x + 1, 10) if x + y <= maxd] for x in range(1, 10)}


# examples: 352 (sum digit in the middle), 523 (up front), 770
assert rules(352) == (False, True, False) and rules(523) == (True, False, False)
assert rules(770) == (True, True, False) and rules(707) == (True, False, True)

# answer
good = [n for n in range(100, 1000) if any(rules(n))]
assert len(good) == 126 == CHOICES[CORRECT_INDEX]

# --- Solution 1: place by place ---
first, middle, last = ([n for n in range(100, 1000) if rules(n)[i]] for i in range(3))
for a in range(1, 10):
    assert sum(n // 100 == a for n in first) == a + 1
    assert sum(n // 100 == a for n in middle) == 10 - a == sum(n // 100 == a for n in last)
assert [n for n in first if n // 100 == 1] == [101, 110]
assert [n % 10 for n in middle if n // 100 == 1] == list(range(9))
assert [n for n in middle if n // 100 == 9] == [990]
assert len(first) == sum(range(2, 11)) == 54
assert len(middle) == len(last) == sum(range(1, 10)) == 45
assert 54 + 45 + 45 == 144
cnt = Counter(first + middle + last)
assert max(cnt.values()) == 2  # nothing counted three times
doubles = {n for n, k in cnt.items() if k == 2}
like770, like707 = {110 * a for a in range(1, 10)}, {101 * a for a in range(1, 10)}
assert doubles == like770 | like707 and len(like770) == len(like707) == 9
assert doubles == {n for n in range(100, 1000) if (d := sorted(digits(n)))[0] == 0 and d[1] == d[2] > 0}
assert len(doubles) == 18 and 144 - 18 == 126

# --- Solution 2: digit sets ---
p = partners(9)
assert p[1] == list(range(2, 9)) and p[2] == list(range(3, 8))
assert [len(p[x]) for x in range(1, 10)] == [7, 5, 3, 1, 0, 0, 0, 0, 0]
assert 7 + 5 + 3 + 1 == 16 and 16 * 6 == 96
assert [x for x in range(1, 10) if 2 * x <= 9] == [1, 2, 3, 4] and 4 * 3 == 12
assert 9 * 2 == 18
assert types(9) == {"distinct": 96, "same": 12, "zero": 18} and 96 + 12 + 18 == 126

# --- Traps ---
assert types(9)["distinct"] == CHOICES[0]   # A: only three different digits, no zero (bank note)
assert 96 + 12 == CHOICES[1]                # B: leaves out {0, z, z} (bank note)
assert 96 + 18 == CHOICES[2]                # C: leaves out {y, y, 2y} (bank note)
assert 54 + 45 + 45 == CHOICES[4]           # E: counts numbers like 770 twice

# --- Variant: every digit seven or less ---
v = partners(7)
assert (v[1], v[2], v[3], v[4]) == ([2, 3, 4, 5, 6], [3, 4, 5], [4], [])
assert 5 + 3 + 1 == 9 and 9 * 6 == 54
assert [x for x in range(1, 8) if 2 * x <= 7] == [1, 2, 3] and 3 * 3 == 9
assert 7 * 2 == 14
assert types(7) == {"distinct": 54, "same": 9, "zero": 14} and 54 + 9 + 14 == 77 == sum(types(7).values())
print("all checks pass: answer 126 (choice D), variant 77")
