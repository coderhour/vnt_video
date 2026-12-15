"""verify.py for 2026-12-15-disjoint-max-min (amc_practice_amc10_mock_test_template:c3-029)."""
from itertools import product
from math import comb
import json, os, re

def pairs(n):
    """All ordered (A, B): each element in A (1), B (2) or neither (0)."""
    for assign in product((0, 1, 2), repeat=n):
        A = [i + 1 for i, a in enumerate(assign) if a == 1]
        B = [i + 1 for i, a in enumerate(assign) if a == 2]
        yield A, B

def piles(n):
    total = good = a_below = b_below = mixed = 0
    for A, B in pairs(n):
        if not A or not B:
            continue
        total += 1
        if max(A) > min(B):
            good += 1
        if max(A) < min(B):
            a_below += 1
        elif max(B) < min(A):
            b_below += 1
        else:
            mixed += 1
    return total, good, a_below, b_below, mixed

# ---- main question (n = 6)
total, good, a_below, b_below, mixed = piles(6)
choices = [129, 301, 442, 473, 600]
correct_index = 3
assert good == 473 == choices[correct_index]
assert total == 602 and a_below == 129 and b_below == 129 and mixed == 344
assert mixed + b_below == good  # "mixed pile plus one clean pile"
assert good > total / 2

# Solution 1 numbers as spoken
assert 3**6 == 729 and 2**6 == 64 and 64 + 64 == 128 and 729 - 128 + 1 == 602
terms = [2**(k - 1) * (2**(6 - k) - 1) for k in range(1, 7)]
assert terms == [31, 30, 28, 24, 16, 0]
assert [(2**(k - 1), 2**(6 - k) - 1) for k in range(1, 6)] == [(1, 31), (2, 15), (4, 7), (8, 3), (16, 1)]
assert sum(terms) == 129 and 602 - 129 == 473
# brute force the "sorted by largest of A" counts
by_k = {}
for A, B in pairs(6):
    if A and B and max(A) < min(B):
        by_k[max(A)] = by_k.get(max(A), 0) + 1
assert by_k == {1: 31, 2: 30, 3: 28, 4: 24, 5: 16}

# Solution 2: choose the used numbers (m of them), good splits = 2^m - 2 - (m - 1)
assert 2**4 - 2 == 14 and 4 - 1 == 3 and 14 - 3 == 11 and comb(6, 4) == 15
rows = [comb(6, m) * (2**m - 2 - (m - 1)) for m in range(2, 7)]
assert rows == [15, 80, 165, 156, 57] and sum(rows) == 473
assert [comb(6, m) for m in range(2, 7)] == [15, 20, 15, 6, 1]
assert [2**m - m - 1 for m in range(2, 7)] == [1, 4, 11, 26, 57]
# brute check for used = {2,3,5,6}: 14 splits, 3 bad
U = [2, 3, 5, 6]
splits = [(A, B) for A, B in pairs(6) if A and B and sorted(A + B) == U]
assert len(splits) == 14 and sum(1 for A, B in splits if max(A) < min(B)) == 3

# Traps (bank choice_notes)
assert 129 == choices[0]                       # stopped at the bad pile
assert 602 // 2 == 301 == choices[1] and 602 % 2 == 0  # halving
# spoken: 442 skips the "- 1" in each of the five rows: 2^(k-1) * 2^(6-k) = 32 per row, 5 x 32 = 160
assert all(2**(k - 1) * 2**(6 - k) == 32 for k in range(1, 6)) and 5 * 32 == 160
bad_without_minus_one = sum(2**(k - 1) * 2**(6 - k) for k in range(1, 6))
assert bad_without_minus_one == 160 and 602 - 160 == 442 == choices[2]
assert 729 - 129 == 600 == choices[4]

# ---- variant (n = 5)
vt, vg, va, vb, vm = piles(5)
assert vg == 131
assert 3**5 == 243 and 2 * 2**5 == 64 and 243 - 64 + 1 == 180 == vt
vterms = [2**(k - 1) * (2**(5 - k) - 1) for k in range(1, 5)]
assert vterms == [15, 14, 12, 8] and sum(vterms) == 49 == va and 180 - 49 == 131

# ---- off-scale / leak checks: no figure with lengths; the pile bar (traps) is after the reveal.
# ---- caption lengths (digits on screen): approximate by converting number words
here = os.path.dirname(os.path.abspath(__file__))
nar = json.load(open(os.path.join(here, 'narration.json')))
lines = [l for s in nar['scenes'] for l in s['lines']]
assert 46 <= len(lines) <= 48, len(lines)
assert lines[0].count(' ') + 1 <= 14
for l in lines:
    cap = re.sub(r'<[^>]+>', '', nar['captions'].get(l, l))
    assert len(cap) <= 110, (len(cap), cap)
    assert '-' not in lines[-1]
print('all checks pass: answer 473 (D), variant 131,', len(lines), 'lines')
