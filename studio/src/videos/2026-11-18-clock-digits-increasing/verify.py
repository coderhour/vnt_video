"""Verify 2026-11-18-clock-digits-increasing (amc_practice_amc8_arithmetic_template:c1-592).

24-hour clock 00:00..23:59: how many times have the four digits strictly increasing?
Choices: 50, 78, 84, 87, 210; correct_index 3 (87).
"""
from itertools import combinations
from math import prod

CHOICES = [50, 78, 84, 87, 210]
CORRECT_INDEX = 3


def inc(s):
    return all(a < b for a, b in zip(s, s[1:]))


times = [f"{h:02d}{m:02d}" for h in range(24) for m in range(60)]
good = [t for t in times if inc(t)]
ANSWER = len(good)
assert ANSWER == 87 and CHOICES[CORRECT_INDEX] == ANSWER
assert "0123" in good and "1459" in good and "1123" not in good  # question examples + "eleven twenty-three is out"
assert good[0] == "0123" and good[-1] == "2359"

# ---- Solution 1: cases by first digit --------------------------------------
by_first = {d: [t for t in good if t[0] == d] for d in "012"}
assert set(t[0] for t in good) == set("012")          # first digit is 0, 1 or 2

# case 0: sort by third digit c; hour-end choices (c-1) from 1..c-1, endings (9-c) from c+1..9
case0 = {}
for c in range(2, 6):
    n = len([t for t in by_first["0"] if int(t[2]) == c])
    assert n == (c - 1) * (9 - c)
    case0[c] = n
assert case0 == {2: 7, 3: 12, 4: 15, 5: 16}            # 1x7, 2x6, 3x5, 4x4
assert all(int(t[2]) <= 5 for t in good)               # minutes' first digit at most 5
assert sum(case0.values()) == len(by_first["0"]) == 50

# case 1: hours 12, 13, 14 only (15..19 would need minutes starting above 5)
hours1 = {}
for t in by_first["1"]:
    hours1[t[:2]] = hours1.get(t[:2], 0) + 1
assert hours1 == {"12": 15, "13": 9, "14": 4}
assert [len([t for t in by_first["1"] if t[:3] == "12" + d]) for d in "345"] == [6, 5, 4]
assert [len([t for t in by_first["1"] if t[:3] == "13" + d]) for d in "45"] == [5, 4]
assert sorted(t[2:] for t in by_first["1"] if t[:2] == "14") == ["56", "57", "58", "59"]
assert len(by_first["1"]) == 28

# case 2: only hour 23, minutes start 4 (5 endings) or 5 (4 endings)
assert set(t[:2] for t in by_first["2"]) == {"23"}
assert [len([t for t in by_first["2"] if t[2] == d]) for d in "45"] == [5, 4]
assert len(by_first["2"]) == 9
assert 50 + 28 + 9 == 87

# ---- Solution 2: focus on the third digit -----------------------------------
sol2 = {}
for c in range(10):
    hrs = [a + b for a, b in combinations("0123456789"[:c], 2)]
    real = [h for h in hrs if int(h) <= 23]
    endings = 9 - c
    n = len([t for t in good if int(t[2]) == c])
    assert n == (len(real) * endings if c <= 5 else 0)   # minutes start at most 5
    if n:
        sol2[c] = (len(hrs), real, endings, n)
assert set(sol2) == {2, 3, 4, 5}
assert sol2[2][1] == ["01"] and sol2[2][2:] == (7, 7)
assert sol2[3][1] == ["01", "02", "12"] and sol2[3][2:] == (6, 18)
assert sol2[4][1] == ["01", "02", "03", "12", "13", "23"] and sol2[4][2:] == (5, 30)
assert sol2[5][0] == 10 and len(sol2[5][1]) == 8 and sol2[5][2:] == (4, 32)
assert sorted(set(a + b for a, b in combinations("01234", 2)) - set(sol2[5][1])) == ["24", "34"]
assert 7 + 18 + 30 + 32 == 87

# ---- Traps --------------------------------------------------------------------
# A 50: only the zero case
assert len(by_first["0"]) == 50
# B 78: zero case + one case, missing hour 23
assert 50 + 28 == 78 and len([t for t in good if t[:2] != "23"]) == 78
# C 84: zero case if minutes could start with 6, 7 or 8 (no minutes limit): 50 + 5x3 + 6x2 + 7x1
extra = {c: (c - 1) * (9 - c) for c in (6, 7, 8)}
assert extra == {6: 15, 7: 12, 8: 7} and sum(extra.values()) == 34
loose0 = [s for s in combinations(range(10), 4) if s[0] == 0]   # 0 then any 3 climbing digits 1..9
assert len(loose0) == 84 == 50 + 34
# E 210: any 4 different digits, sorted: 10*9*8*7 / (4*3*2*1)
all4 = list(combinations(range(10), 4))
assert len(all4) == 210 == prod([10, 9, 8, 7]) // prod([4, 3, 2, 1]) and prod([10, 9, 8, 7]) == 5040
assert "6789" not in times and 210 - 87 > 87                     # 67:89 not a time; most lists aren't times
# every wrong choice is accounted for
assert {50, 78, 84, 210} == set(CHOICES) - {ANSWER}

# recap: both limits matter: climbing lists with third digit <= 5 = 95, minus 8 fake hours (24, 34)
assert len([s for s in all4 if s[2] <= 5]) == 95 and 95 - 8 == 87

# ---- Variant: 12-hour clock 1:00..12:59, no leading zero ----------------------
vtimes = [f"{h}{m:02d}" for h in range(1, 13) for m in range(60)]
vgood = [t for t in vtimes if inc(t)]
three = [t for t in vgood if len(t) == 3]
four = [t for t in vgood if len(t) == 4]
assert len(three) == 50 and sorted("0" + t for t in three) == sorted(by_first["0"])  # zero case, zero dropped
assert not [t for t in four if t[:2] in ("10", "11")]
assert len(four) == 15 and all(t[:2] == "12" for t in four)
VARIANT = len(vgood)
assert VARIANT == 65 == 50 + 15
assert VARIANT not in CHOICES

print("answer", ANSWER, "choice", "ABCDE"[CORRECT_INDEX])
print("solution 1: zero", case0, "one", hours1, "two", len(by_first["2"]))
print("solution 2:", {c: (v[0], len(v[1]), v[2], v[3]) for c, v in sol2.items()})
print("traps: A 50, B 78, C 84 = 50 + 34, E 210")
print("variant (12-hour clock):", VARIANT, "= 50 + 15")
print("all checks pass")
