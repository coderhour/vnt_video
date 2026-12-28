"""verify.py for 2026-12-28-times-ten-loops-of-77 (amc_practice_amc10_number_theory_template:c2-030).
Brute force: follow x -> remainder of 10x by N, count loops; then every number the script says."""
import json
from math import gcd
from pathlib import Path


def loops(n):
    seen, out = set(), []
    for s in range(n):
        if s in seen:
            continue
        cyc, x = [], s
        while x not in seen:
            seen.add(x); cyc.append(x); x = 10 * x % n
        assert x == s
        out.append(cyc)
    return out


def home(n, k):
    """numbers back at their start after k moves"""
    return [x for x in range(n) if x * 10**k % n == x]


L = loops(77)
choices, correct_index = [10, 16, 17, 18, 22], 2
assert len(L) == choices[correct_index] == 17
assert 10 * 8 == 80 and 80 - 77 == 3

# Solution 1: families by gcd with 77
assert 77 == 7 * 11 and 10 == 2 * 5
assert all(gcd(10 * x % 77, 77) == gcd(x, 77) for x in range(77))
fam = {g: [x for x in range(77) if gcd(x, 77) == g] for g in (77, 7, 11, 1)}
assert {g: len(v) for g, v in fam.items()} == {77: 1, 7: 10, 11: 6, 1: 60}
assert max(fam[7]) == 70 and max(fam[11]) == 66 and 77 - 1 - 10 - 6 == 60
by = {g: [c for c in L if gcd(c[0], 77) == g] for g in fam}
assert by[77] == [[0]]
assert 10 * 70 == 700 and 9 * 77 == 693 and 700 - 693 == 7
assert by[7] == [[7, 70], [14, 63], [21, 56], [28, 49], [35, 42]]
assert 10 * 11 == 110 and 110 - 77 == 33
assert by[11] == [[11, 33, 22, 66, 44, 55]]
one = [1, 10, 23, 76, 67, 54]
assert by[1][0] == one and 100 - 77 == 23
assert [2 * x % 77 for x in one] == [2, 20, 46, 75, 57, 31] == by[1][1]
for a in fam[1]:  # the first loop times any family member is again a 6-stop loop
    c = [a * x % 77 for x in one]
    assert len(set(c)) == 6 and all(10 * c[i] % 77 == c[(i + 1) % 6] for i in range(6))
assert all(len(c) == 6 for c in by[1]) and len(by[1]) == 60 // 6 == 10
assert 1 + 5 + 1 + 10 == 17

# Solution 2: who is home after k moves (gain = 10^k - 1 copies)
assert [10**k - 1 for k in (1, 2, 3, 6)] == [9, 99, 999, 999999]
assert gcd(9, 77) == 1 and gcd(99, 77) == 11 and gcd(999, 77) == 1
assert home(77, 1) == [0] == home(77, 3)
assert home(77, 2) == [0] + fam[7] and len(home(77, 2)) == 11
assert 12987 * 77 == 999999 and len(home(77, 6)) == 77
assert all(6 % len(c) == 0 for c in L)
assert 77 - 11 == 66 and 66 // 6 == 11 == sum(len(c) == 6 for c in L) and 1 + 5 + 11 == 17

# Wrong choices
assert len(by[1]) == choices[0]                    # A: only the 60 numbers sharing no factor
assert len(L) - 1 == choices[1]                    # B: zero left out
assert (1 + 5) + (1 + 1) + 10 == choices[3]        # D: zero counted with the sevens and with the elevens
assert 1 + 5 + len(fam[11]) + 10 == choices[4]     # E: each multiple of 11 as a loop by itself

# Variant: 0..32, ten times, remainder by 33
V = loops(33)
assert len(V) == 18 and 33 == 3 * 11 and 9 % 3 == 0 and 99 == 3 * 33
assert home(33, 1) == [0, 11, 22] and len(home(33, 2)) == 33
assert sum(len(c) == 1 for c in V) == 3 and sum(len(c) == 2 for c in V) == 15 == 30 // 2

# Recap's take-home rule (dividing by 39) really does split into closed loops
assert gcd(10, 39) == 1 and len(loops(39)) == 9

n = json.loads((Path(__file__).resolve().parent / 'narration.json').read_text())
lines = {s['id']: s['lines'] for s in n['scenes']}
assert lines['sol1-big'][-1] == 'Seventeen!' and lines['variant-answer'][-1] == 'Eighteen loops!'
assert sum(map(len, lines.values())) <= 58
print('OK: answer 17 (choice C), variant 18')
