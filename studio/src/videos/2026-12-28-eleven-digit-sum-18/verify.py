"""Verify 2026-12-28-eleven-digit-sum-18 (amc_practice_amc10_number_theory_template:c2-019).
Q: How many six-digit positive integers are divisible by 11 and have digits that add up to 18?
Choices 495, 2025, 2475, 3025, 4950; correct_index 2 (2475).
Variant: four-digit numbers divisible by 11 with digit sum 10 -> 30.  Every number the narration states is checked."""
import json
from itertools import product
from math import comb
from pathlib import Path

def digits(n): return list(map(int, str(n)))
def odd_even(n):
    d = digits(n)
    return sum(d[0::2]), sum(d[1::2])
def fills(places, s, lead=False):
    return [t for t in product(range(10), repeat=places) if sum(t) == s and (not lead or t[0] >= 1)]

choices = [495, 2025, 2475, 3025, 4950]
six = [n for n in range(100000, 1000000) if n % 11 == 0 and sum(digits(n)) == 18]
assert len(six) == 2475 == choices[2] and 2475 < 3000

# --- The eleven rule (places from the left)
assert all((n % 11 == 0) == ((odd_even(n)[0] - odd_even(n)[1]) % 11 == 0) for n in range(100000, 1000000, 37))
assert 10 == 11 - 1 and 100 == 99 + 1 and 99 % 11 == 0
assert all((10 ** k - (-1) ** k) % 11 == 0 for k in range(6))

# --- The split: the sums make 18; differing by 11 would need 2 x smaller = 7; 22 is past 18
assert 18 - 11 == 7 and 7 % 2 == 1
assert [o for o in range(19) if (o - (18 - o)) % 11 == 0] == [9]
assert max(abs(o - (18 - o)) for o in range(19)) == 18 < 22
assert {odd_even(n) for n in six} == {(9, 9)}
assert 333333 in six and odd_even(333333) == (9, 9)

# --- Job one / job two: the tables
rows = {a: fills(2, 9 - a) for a in range(10)}
assert [len(rows[a]) for a in range(1, 10)] == [9, 8, 7, 6, 5, 4, 3, 2, 1]
assert (rows[1][0], rows[1][-1]) == ((0, 8), (8, 0))
assert (rows[2][0], rows[2][-1]) == ((0, 7), (7, 0))
assert rows[9] == [(0, 0)]
assert sum(range(1, 10)) == 45 == len(fills(3, 9, lead=True))
assert (rows[0][0], rows[0][-1], len(rows[0])) == ((0, 9), (9, 0), 10)
assert 45 + 10 == 55 == len(fills(3, 9))
assert 45 * 50 == 2250 and 45 * 5 == 225 and 2250 + 225 == 45 * 55 == 2475

# --- Solution 2: dots and dividers
assert 9 + 2 == 11 and 11 * 10 // 2 == 55 == comb(11, 2)
groups = [t for t in product(range(10 + 5), repeat=3) if sum(t) == 9]
assert len(groups) == 55 and max(map(max, groups)) == 9      # no group passes 9, so nothing to remove
assert 9 - 1 == 8 and 8 + 2 == 10 and 10 * 9 // 2 == 45 == comb(10, 2)

# --- Traps ("what you'd get if")
assert 9 * 55 == 495 == choices[0]          # A: nine first digits, places three and five not counted
assert 45 * 45 == 2025 == choices[1]        # B: zero also banned in place two
assert any(digits(n)[1] == 0 for n in six)  #    ... but a zero there is fine
assert 55 * 55 == 3025 == choices[3]        # D: first digit may be zero
z = [0, 9, 9, 0, 0, 0]                      #    ... 099000 = 99,000 passes both tests but has five digits
assert sum(z[0::2]) == sum(z[1::2]) == 9 and 99000 % 11 == 0 and len(str(99000)) == 5
assert 2475 * 2 == 4950 == choices[4]       # E: doubled for a swap that changes nothing

# --- Variant: four digits, digit sum 10
four = [n for n in range(1000, 10000) if n % 11 == 0 and sum(digits(n)) == 10]
assert {odd_even(n) for n in four} == {(5, 5)}
o, e = fills(2, 5, lead=True), fills(2, 5)
assert (o[0], o[-1], len(o)) == ((1, 4), (5, 0), 5)
assert (e[0], e[-1], len(e)) == ((0, 5), (5, 0), 6)
assert 5 * 6 == 30 == len(four)

# --- The script
here = Path(__file__).resolve().parent
n = json.loads((here / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert not any("thirteen" in l or "twelve" in l for l in lines)   # the parent's numbers
bank = here.parents[4] / "vnt/priv/quiz_banks/amc_practice_amc10_number_theory_template.json"
if bank.exists():
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == "c2-019": yield x
            x = list(x.values())
        if isinstance(x, list):
            for y in x: yield from find(y)
    q = next(find(json.loads(bank.read_text())))
    assert q["correct_index"] == 2 and [int(c.strip("\\()")) for c in q["choices"]] == choices
print("all checks pass: 2475, variant 30,", len(lines), "lines")
