"""Verify 2026-12-28-self-powers-up-to-2024 (amc_practice_amc10_number_theory_template:c4-012).

Units digit of 1^1 + 2^2 + ... + 2024^2024.  Choices 0, 2, 4, 6, 8; correct_index 1 (= 2).
"""
import json
from pathlib import Path

CHOICES, CORRECT_INDEX = [0, 2, 4, 6, 8], 1

# --- brute force with exact big integers
total = sum(n ** n for n in range(1, 2025))
assert total % 10 == 2 == CHOICES[CORRECT_INDEX]
last = 2024 ** 2024
assert 10 ** 6691 <= last < 10 ** 6692          # the final power has 6,692 digits
assert 10 ** 6691 <= total < 10 ** 6692         # intro: the sum has more than 6,000 digits

def u(n):
    return pow(n, n, 10)

# --- sol1-idea
assert 27 + 16 == 43 and 7 + 6 == 13 and 16 * 16 == 256 and 6 * 6 == 36

# --- sol1-period
def cycle(d):
    out, x = [], d
    while not out or x != out[0]:
        out.append(x)
        x = x * d % 10
    return out
CYC = {d: cycle(d) for d in range(10)}
assert CYC == {0: [0], 1: [1], 2: [2, 4, 8, 6], 3: [3, 9, 7, 1], 4: [4, 6], 5: [5], 6: [6],
               7: [7, 9, 3, 1], 8: [8, 4, 2, 6], 9: [9, 1]}
assert {len(c) for c in CYC.values()} == {1, 2, 4}
assert all(pow(n, e + 4, 10) == pow(n, e, 10) for n in range(100) for e in range(1, 60))
assert next(k for k in range(1, 99) if k % 10 == 0 and k % 4 == 0) == 20
assert all(u(n) == u(n + 20) for n in range(1, 2025))
assert not any(all(u(n) == u(n + p) for n in range(1, 200)) for p in range(1, 20))   # 20 is the shortest repeat
assert u(2) == u(22) == 4

# --- sol1-terms
U = [u(n) for n in range(1, 21)]
assert U == [1, 4, 7, 6, 5, 6, 3, 6, 9, 0, 1, 6, 3, 6, 5, 6, 7, 4, 9, 0]
shrink = lambda e: (e - 1) % 4 + 1                 # take fours away, stop at a power from 1 to 4
assert [shrink(n) for n in (7, 8, 9, 10, 11, 12, 13, 17, 18)] == [3, 4, 1, 2, 3, 4, 1, 1, 2]
assert all(pow(n, shrink(n), 10) == u(n) for n in range(1, 2025))
assert (3 ** 3, 7 ** 3, 8 ** 4, 10 ** 2, 11 ** 3, 2 ** 4, 8 ** 2) == (27, 343, 4096, 100, 1331, 16, 64)

# --- sol1-add
assert sum(U[:10]) == sum(U[10:]) == 47 and sum(U) == 94
assert 101 * 20 == 2020 and 2024 - 2020 == 4 and 101 * 4 == 404 and 101 * 94 % 10 == 4
LEFT = [u(n) for n in range(2021, 2025)]
assert LEFT == U[:4] == [1, 4, 7, 6] and sum(LEFT) == 18 and 4 + 8 == 12

# --- sol2: pairs ten apart
P = {n: u(n) + u(n + 10) for n in range(1, 11)}
assert P == {1: 2, 2: 10, 3: 10, 4: 12, 5: 10, 6: 12, 7: 10, 8: 10, 9: 18, 10: 0}
assert P[1] + P[4] + P[6] + P[9] == 2 + 12 + 12 + 18 == 44

# --- traps
assert sum(u(n) for n in range(1, 2021)) % 10 == 4                            # C 4: stops at 2020
assert sum(LEFT) % 10 == 8                                                    # E 8: leftovers only
assert sum(1 if n % 10 == 9 else u(n) for n in range(1, 2025)) % 10 == 6      # D 6: all nines read as 1
assert 94 - 8 - 8 == 78 and 101 * 78 % 10 == 8 and 8 + 8 == 16
assert (sum(u(n) for n in range(1, 2024)) + 4) % 10 == 0                      # A 0: 2024^2024 read as 4
assert 1 + 4 + 7 + 4 == 16 and 4 + 6 == 10

# --- variant: stop at 65^65
assert sum(n ** n for n in range(1, 66)) % 10 == 5
assert 3 * 20 == 60 and 65 - 60 == 5 and 3 * 4 == 12 and [u(n) for n in range(61, 66)] == [1, 4, 7, 6, 5]
assert 1 + 4 + 7 + 6 + 5 == 23 and 2 + 3 == 5 and 4 + 3 == 7                  # 7 = only one block counted

# --- script shape
N = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
LINES = [l for s in N['scenes'] for l in s['lines']]
assert len(LINES) <= 58 and set(N['captions']) <= set(LINES)
print('ALL OK:', len(LINES), 'lines, answer 2 (choice B), variant 5')
