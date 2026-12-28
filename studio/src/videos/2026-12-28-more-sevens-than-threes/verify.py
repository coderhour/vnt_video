"""Checks for 2026-12-28-more-sevens-than-threes.

Question (amc_practice_amc10_counting_template:c1-490): how many integers from 1 to 999 have more digits
equal to 7 than digits equal to 3?  Choices 200, 216, 220, 280, 440; correct_index 2 (220).
"""
import json
from itertools import product
from pathlib import Path


def more7(s):
    return s.count("7") > s.count("3")


# --- the question, brute force ---
choices = [200, 216, 220, 280, 440]
ans = sum(more7(str(n)) for n in range(1, 1000))
assert ans == 220 == choices[2]
assert all(more7(str(n)) == more7(f"{n:03d}") for n in range(1000))  # front zeros change nothing
assert more7("737") and "370".count("3") == "370".count("7") == 1

# --- Solution 1: sort by the number of 7s ---
codes = ["".join(t) for t in product("0123456789", repeat=3)]
assert len(codes) == 1000 == 10**3
good = [c for c in codes if more7(c)]
by7 = [sum(c.count("7") == k for c in good) for k in range(4)]
assert by7 == [0, 192, 27, 1]
assert 3 * 8 * 8 == 192 and 3 * 9 == 27 and 192 + 27 + 1 == 220
assert all("3" not in c for c in good if c.count("7") == 1)
assert "000" not in good

# --- Solution 2: the swap ---
swap = str.maketrans("37", "73")
less = [c for c in codes if c.count("7") < c.count("3")]
ties = [c for c in codes if c.count("7") == c.count("3")]
assert "737".translate(swap) == "373"
assert sorted(c.translate(swap) for c in good) == sorted(less)
assert all(c.translate(swap) in ties for c in ties)
assert sum(c.count("7") == 0 for c in ties) == 8**3 == 512
assert sum(c.count("7") == 1 for c in ties) == 3 * 2 * 8 == 48
assert 512 + 48 == 560 == len(ties)
assert 1000 - 560 == 440 and 440 // 2 == 220

# --- wrong choices ---
assert len(good) + len(less) == 440                      # E: every code that isn't a tie
assert 560 // 2 == 280                                   # D: half of the ties
missed = [c for c in good if c == "777" or (c.count("7") == 2 and "3" in c)]
assert sorted(missed) == ["377", "737", "773", "777"]    # B: these four missed
assert 220 - len(missed) == 216
assert 220 - 200 == 20                                   # A: twenty short

# --- variant: three-digit numbers with digits 1 to 5, more 5s than 1s ---
v = ["".join(t) for t in product("12345", repeat=3)]
assert len(v) == 5**3 == 125
vt = [c for c in v if c.count("5") == c.count("1")]
assert sum(c.count("5") == 0 for c in vt) == 3**3 == 27
assert sum(c.count("5") == 1 for c in vt) == 3 * 2 * 3 == 18
assert len(vt) == 27 + 18 == 45 and 125 - 45 == 80
assert sum(c.count("5") > c.count("1") for c in v) == 40 == 80 // 2
assert 3 * 3 * 3 + 3 * 4 + 1 == 40                       # direct way, not spoken

# --- script format ---
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in nar["scenes"] for x in s["lines"]]
assert len(lines) <= 58
assert set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(x, x)) <= 95 for x in lines)

print(f"all checks pass: answer 220 (choice C), variant 40, {len(lines)} lines")
