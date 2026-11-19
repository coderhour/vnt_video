"""Verify 2026-11-18-threes-in-100-to-200 (amc_practice_amc8_number_theory_template:c1-658).

Largest k with 3^k dividing 100 x 101 x ... x 200. Brute force on the real product,
plus every number the narration says (solutions, traps, variant).
"""
import json
import pathlib
from math import prod

BANK = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")
CHOICES = [33, 48, 49, 50, 97]


def bank_question():
    data = json.loads(BANK.read_text())
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    for q in qs:
        if q.get("id") == "c1-658":
            return q
    raise SystemExit("question c1-658 not found")


def vp(n, p):
    """How many times p divides n."""
    c = 0
    while n % p == 0:
        n //= p
        c += 1
    return c


def multiples(lo, hi, m):
    return [n for n in range(lo, hi + 1) if n % m == 0]


q = bank_question()
assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES, q["choices"]

# --- brute force -----------------------------------------------------------
P = prod(range(100, 201))
k = vp(P, 3)
assert k == 49, k
assert P % 3**49 == 0 and P % 3**50 != 0
assert CHOICES[q["correct_index"]] == k == 49
print("answer: k =", k, "-> choice", "ABCDE"[q["correct_index"]])

# --- asked: 18 = 2 x 3 x 3 has two threes ----------------------------------
assert 18 == 2 * 3 * 3 and vp(18, 3) == 2

# --- Solution 1: layers -----------------------------------------------------
m3 = multiples(100, 200, 3)
assert m3[0] == 102 == 3 * 34 and m3[-1] == 198 == 3 * 66
assert len(m3) == 66 - 34 + 1 == 33
assert 108 == 4 * 27 and vp(108, 3) == 3
m9 = multiples(100, 200, 9)
assert m9[0] == 108 == 9 * 12 and m9[-1] == 198 == 9 * 22
assert len(m9) == 22 - 12 + 1 == 11
m27 = multiples(100, 200, 27)
assert m27 == [108, 135, 162, 189]
m81 = multiples(100, 200, 81)
assert m81 == [162] and 162 == 2 * 81
assert 3 * 81 == 243 > 200
assert vp(162, 3) == 4 and 162 in m3 and 162 in m9 and 162 in m27 and 162 in m81
layers = [len(m3), len(m9), len(m27), len(m81)]
assert layers == [33, 11, 4, 1] and sum(layers) == 49
# layer sum == true count number by number
assert sum(vp(n, 3) for n in range(100, 201)) == sum(layers)
print("solution 1 layers:", layers, "=", sum(layers))

# --- Solution 2: top minus bottom ------------------------------------------
assert prod(range(1, 201)) == prod(range(1, 100)) * P
assert divmod(200, 3) == (66, 2)
top = [200 // 3, 200 // 9, 200 // 27, 200 // 81]
assert top == [66, 22, 7, 2] and sum(top) == 97
assert sum(top) == vp(prod(range(1, 201)), 3)
bot = [99 // 3, 99 // 9, 99 // 27, 99 // 81]
assert bot == [33, 11, 3, 1] and sum(bot) == 48
assert sum(bot) == vp(prod(range(1, 100)), 3)
assert 97 - 48 == 49
# hook: 1..99 has 48 threes, 100..200 has 49 -> the second wins by one
assert vp(prod(range(1, 100)), 3) == 48 < 49
# "subtract up to 99, not 100": 100 is in our product (here it changes nothing for 3s)
assert sum(100 // 3**i for i in range(1, 5)) == 48
print("solution 2:", sum(top), "-", sum(bot), "=", sum(top) - sum(bot))

# --- traps -----------------------------------------------------------------
trap_A = len(m3)                                   # only the first layer
trap_B = sum(bot)                                  # count for 1..99
m81_from_1 = multiples(1, 200, 81)                 # 81 and 162 (81 < 100!)
assert m81_from_1 == [81, 162]
trap_D = len(m3) + len(m9) + len(m27) + len(m81_from_1)
trap_E = sum(top)                                  # all threes up to 200
assert [trap_A, trap_B, trap_D, trap_E] == [33, 48, 50, 97]
assert 162 in m3 and vp(162, 3) == 4               # "misses extra threes in numbers like 162"
print("traps: A", trap_A, " B", trap_B, " D", trap_D, " E", trap_E)

# --- variant: factors of 5 in 100 x ... x 200 ------------------------------
kv = vp(P, 5)
m5 = multiples(100, 200, 5)
assert m5[0] == 100 == 5 * 20 and m5[-1] == 200 == 5 * 40
assert len(m5) == 40 - 20 + 1 == 21
m25 = multiples(100, 200, 25)
assert m25 == [100, 125, 150, 175, 200]
m125 = multiples(100, 200, 125)
assert m125 == [125] and 125 == 5 * 5 * 5 and 5 * 125 == 625 > 200
assert len(m5) + len(m25) + len(m125) == 21 + 5 + 1 == 27 == kv
# top-minus-bottom cross-check (not narrated, kept for the reviewer)
assert (200 // 5 + 200 // 25 + 200 // 125) - (99 // 5 + 99 // 25) == 49 - 22 == 27
# using 100 instead of 99 at the bottom would be wrong here (100 is in the product)
assert (200 // 5 + 200 // 25 + 200 // 125) - (100 // 5 + 100 // 25) == 25 != kv
print("variant: fives =", kv)

print("all checks passed")
