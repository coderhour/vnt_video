"""Verify 2026-11-18-cupcake-price (amc_practice_amc8_arithmetic_template:c1-297).

All money in cents (integers), so nothing is rounded.
"""
import json
import pathlib

BANK = pathlib.Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")
CHOICES = [75, 90, 96, 99, 100]


def bank_question():
    data = json.loads(BANK.read_text())
    qs = data["questions"] if isinstance(data, dict) and "questions" in data else data
    for q in qs:
        if q.get("id") == "c1-297":
            return q
    raise SystemExit("question c1-297 not found")


# --- original problem -------------------------------------------------------
P0, N0, STEP, DROP, COST = 200, 60, 25, 4, 75   # cents, cupcakes


def price(k): return P0 + STEP * k
def margin(k): return price(k) - COST
def sold(k): return N0 - DROP * k
def profit(k): return margin(k) * sold(k)        # cents
def revenue(k): return price(k) * sold(k)        # cents


ks = range(0, N0 // DROP + 1)                    # every raise count with sales >= 0
best_k = max(ks, key=profit)
best = profit(best_k)
assert best % 100 == 0
best_d = best // 100
assert best_k == 5 and best_d == 100
assert [k for k in ks if profit(k) == best] == [5], "unique maximum"

q = bank_question()
assert CHOICES[q["correct_index"]] == best_d, (q["correct_index"], best_d)
print(f"answer: {best_d} dollars at {best_k} raises (choice index {q['correct_index']} = E)")

# Solution 1: the table (rows said in sol1)
table = {0: (125, 60, 7500), 1: (150, 56, 8400), 2: (175, 52, 9100), 3: (200, 48, 9600),
         4: (225, 44, 9900), 5: (250, 40, 10000), 6: (275, 36, 9900)}
for k, (m, n, p) in table.items():
    assert (margin(k), sold(k), profit(k)) == (m, n, p), k
assert price(5) == 325
# rises up to k=5, then falls forever after (single peak)
assert all(profit(k + 1) > profit(k) for k in range(0, 5))
assert all(profit(k + 1) < profit(k) for k in range(5, max(ks)))
print("sol1 table ok:", {k: v[2] // 100 for k, v in table.items()})

# Solution 2: quarters. margin = (5+n) quarters, sold = 4(15-n), profit dollars = (5+n)(15-n)
for k in ks:
    assert margin(k) == 25 * (5 + k)
    assert sold(k) == 4 * (15 - k)
    assert profit(k) == 100 * (5 + k) * (15 - k)
    assert (5 + k) + (15 - k) == 20
assert N0 == 4 * 15 and 125 == 5 * 25
# fixed sum 20: product = 100 - d*d (d = distance from 10)
for d in range(0, 11):
    assert (10 + d) * (10 - d) == 100 - d * d
assert 10 * 10 == 100 and 9 * 11 == 99 and 8 * 12 == 96
# strip picture: 10x10 square, move a 1x10 strip to the side of a 9-tall rectangle -> 1 square left over
assert 10 * 10 - 1 * 10 + 1 * 9 == 9 * 11 == 99
print("sol2 quarters ok: (5+n)(15-n), sum 20, 10x10=100, 9x11=99, 8x12=96")

# Traps
assert profit(0) // 100 == 75                       # A: no raise
assert margin(1) * N0 == 9000                       # B: one raise, forgot sales drop: 1.50 x 60 = 90
assert revenue(3) == 275 * 48 == 13200 and revenue(4) == 300 * 44 == 13200
assert max(revenue(k) for k in ks) == 13200
assert [k for k in ks if revenue(k) == 13200] == [3, 4]   # revenue peaks at 3 or 4 raises
assert profit(3) // 100 == 96 and profit(4) // 100 == 99  # C, D: stopping at the revenue peak
assert profit(6) // 100 == 99                       # D again: one raise too many, a dollar less
assert best_d - profit(6) // 100 == 1
print("traps ok: 75 (no raise), 90 (1.50x60), revenue 132 at 3/4 raises -> 96/99, 99 at 6 raises")

# --- variant ------------------------------------------------------------------
VP0, VN0, VSTEP, VDROP, VCOST = 300, 40, 50, 2, 100


def vprofit(k): return (VP0 + VSTEP * k - VCOST) * (VN0 - VDROP * k)


vks = range(0, VN0 // VDROP + 1)
vbest_k = max(vks, key=vprofit)
assert vbest_k == 8 and vprofit(8) == 14400
assert [k for k in vks if vprofit(k) == 14400] == [8]
for k in vks:
    assert (VP0 + VSTEP * k - VCOST) == 50 * (4 + k)   # half dollars: 4 + n
    assert VN0 - VDROP * k == 2 * (20 - k)
    assert vprofit(k) == 100 * (4 + k) * (20 - k)
assert 300 - 100 == 200 and 12 * 12 == 144 and 4 + 8 == 12 and 20 - 8 == 12
assert VP0 + VSTEP * 8 == 700 and 700 - VCOST == 600 and VN0 - VDROP * 8 == 24 and 6 * 24 == 144
print("variant ok: 8 raises, price $7, 24 sold, profit $144")
print("ALL CHECKS PASSED")
