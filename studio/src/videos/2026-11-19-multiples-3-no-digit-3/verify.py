"""Verify 2026-11-19-multiples-3-no-digit-3 (amc_practice_amc8_mixed_template:c1-437).

How many multiples of 3 from 1 to 200 have no digit 3?  Choices 13, 52, 53, 54, 66; correct_index 2 (53).
No geometry figure: nothing on screen can be measured, so there is no off-scale check.
"""
import json
from pathlib import Path

CHOICES = [13, 52, 53, 54, 66]
CORRECT_INDEX = 2

# bank check (if the vnt repo is present)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")
if bank.exists():
    data = json.loads(bank.read_text())
    qs = data["questions"] if isinstance(data, dict) else data
    q = next(q for q in qs if q["id"] == "c1-437")
    assert q["correct_index"] == CORRECT_INDEX
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES

# --- brute force ---------------------------------------------------------------------------------
mults = [n for n in range(1, 201) if n % 3 == 0]
answer = sum(1 for n in mults if "3" not in str(n))
assert answer == 53 == CHOICES[CORRECT_INDEX], answer

# --- Solution 1: count all, then take away -------------------------------------------------------
assert 3 * 66 == 198 and 3 * 67 == 201 and len(mults) == 66
ones3 = [n for n in mults if n % 10 == 3]
assert ones3 == [3, 33, 63, 93, 123, 153, 183]           # jump by thirty
assert all(b - a == 30 for a, b in zip(ones3, ones3[1:])) and 183 + 30 == 213 > 200
tens3 = [n for n in mults if (n // 10) % 10 == 3]
assert tens3 == [30, 33, 36, 39, 132, 135, 138]          # 4 in the thirties + 3 in the one-thirties
hund3 = [n for n in mults if n >= 100 and n // 100 == 3]
assert hund3 == []                                       # no hundreds-digit three up to 200
both = sorted(set(ones3) & set(tens3))
assert both == [33]
with3 = sorted(set(ones3) | set(tens3))
assert len(with3) == 7 + 7 - 1 == 13
assert with3 == [3, 30, 33, 36, 39, 63, 93, 123, 132, 135, 138, 153, 183]   # bank's list
assert 66 - 13 == 53

# --- Solution 2: digit teams ---------------------------------------------------------------------
digits = [d for d in range(10) if d != 3]
teams = {r: [d for d in digits if d % 3 == r] for r in range(3)}
assert teams == {0: [0, 6, 9], 1: [1, 4, 7], 2: [2, 5, 8]}  # three on every team
assert [d for d in range(10) if d % 3 == 0] == [0, 3, 6, 9]  # the zero team lost the three
# 00..99 as two digits: tens digit 9 ways, then exactly one team (3 digits) fixes the sum
for t in digits:
    ok = [u for u in digits if (t + u) % 3 == 0]
    assert len(ok) == 3 and sorted(ok) == teams[(-t) % 3]
low = [(t, u) for t in digits for u in digits if (t + u) % 3 == 0]
assert len(low) == 9 * 3 == 27 and (0, 0) in low
low_count = 27 - 1                                       # drop 00 = zero
assert low_count == 26 == sum(1 for n in range(1, 100) if n % 3 == 0 and "3" not in str(n))
for t in digits:                                          # 1 t u: the leading one adds one to the sum
    assert len([u for u in digits if (1 + t + u) % 3 == 0]) == 3
high = sum(1 for n in range(100, 200) if n % 3 == 0 and "3" not in str(n))
assert high == 27
assert 2 + 0 + 0 == 2 and 200 % 3 != 0                    # 200 is out
assert low_count + high == 53

# --- traps (as spoken) ---------------------------------------------------------------------------
assert len(mults) == 66 == CHOICES[4]                     # E: stopped after counting, took none away
assert len(with3) == 13 == CHOICES[0]                     # A: counted the numbers WITH a three
assert 66 - (7 + 7) == 52 == CHOICES[1]                   # B: 33 counted twice -> 14 taken away
assert 27 + 27 == 54 == CHOICES[3]                        # D: kept 00 in the team count

# --- variant: no digit 7 -------------------------------------------------------------------------
v = sum(1 for n in mults if "7" not in str(n))
assert v == 55 and v not in CHOICES
dig7 = [d for d in range(10) if d != 7]
vteams = {r: [d for d in dig7 if d % 3 == r] for r in range(3)}
assert vteams == {0: [0, 3, 6, 9], 1: [1, 4], 2: [2, 5, 8]}   # uneven: 4, 2, 3
v_ones = [n for n in mults if n % 10 == 7]
assert v_ones == [27, 57, 87, 117, 147, 177] and 177 + 30 == 207 > 200
assert min(n for n in range(1, 200) if n % 10 == 7 and n % 3 == 0) == 27   # 7 and 17 aren't multiples
v_tens = [n for n in mults if (n // 10) % 10 == 7]
assert v_tens == [72, 75, 78, 171, 174, 177]
assert sorted(set(v_ones) & set(v_tens)) == [177]
assert 6 + 6 - 1 == 11 == len(set(v_ones) | set(v_tens))
assert 66 - 11 == 55 == v

# --- examples said on screen ---------------------------------------------------------------------
assert 12 % 3 == 0 and 42 % 3 == 0 and "3" not in "1242"   # kept examples
assert 36 % 3 == 0 and 135 % 3 == 0                         # out (they have a 3)

assert [u for u in digits if (4 + u) % 3 == 0] == [2, 5, 8]   # "say the tens digit is four"
print("all checks pass: answer 53 (C); traps 13, 52, 54, 66; variant (no digit 7) 55")
