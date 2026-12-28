"""Checks for 2026-12-28-equal-steps-to-100-lists (amc_practice_amc10_mock_test_template:c1-273).

Increasing arithmetic sequences of >= 3 positive integers with sum 100: 20 (choice C, index 2). Variant: sum 40 -> 6.
"""
import json
from collections import Counter
from pathlib import Path


def seqs(S, amin=1, dmin=1):
    """Brute force: every (n, d, terms) with n >= 3 terms, first term >= amin, step >= dmin, sum S."""
    out = []
    for n in range(3, S + 1):
        for d in range(dmin, S + 1):
            for a in range(amin, S + 1):
                t = [a + k * d for k in range(n)]
                if sum(t) == S:
                    out.append((n, d, t))
                if sum(t) > S:
                    break
    return out


def lens(lst):
    return dict(Counter(n for n, *_ in lst))


def steps(lst, n):
    return sorted(d for m, d, _ in lst if m == n)


# ---- question ----
main = seqs(100)
lists = [t for *_, t in main]
assert len(main) == 20 and [18, 19, 20, 21, 24].index(len(main)) == 2
assert lens(main) == {4: 8, 5: 9, 8: 2, 10: 1}
assert sum(range(9, 17)) == 100 and list(range(9, 17)) in lists  # intro

# ---- solution 1 ----
assert 7 + 16 == 10 + 13 == 23 and sum([7, 10, 13, 16]) == 46 and 4 * 23 == 2 * 46
assert all(n * (t[0] + t[-1]) == 200 for n, _, t in main)
assert sum(range(1, 14)) == 91 and sum(range(1, 15)) == 105
assert [n for n in range(3, 14) if 200 % n == 0] == [4, 5, 8, 10]
# five terms
assert 200 // 5 == 40 and all(t[2] == 20 for n, _, t in main if n == 5)
assert steps(main, 5) == list(range(1, 10))
assert [18, 19, 20, 21, 22] in lists and [2, 11, 20, 29, 38] in lists and 20 - 2 * 10 == 0
# four terms
assert 200 // 4 == 50 and all(t[1] + t[2] == 50 and 2 * (25 - t[1]) == d for n, d, t in main if n == 4)
assert steps(main, 4) == list(range(2, 17, 2)) and len(steps(main, 4)) == 8
assert [1, 17, 33, 49] in lists and 50 - 3 * 18 < 2  # step 18: two first terms would be -4
# eight terms
assert 200 // 8 == 25 and steps(main, 8) == [1, 3]
assert [2, 5, 8, 11, 14, 17, 20, 23] in lists and 7 * 5 == 35 > 25
# ten terms
assert 200 // 10 == 20 and steps(main, 10) == [2] and list(range(1, 20, 2)) in lists and 9 * 4 == 36 > 20
assert 8 + 9 + 2 + 1 == 20

# ---- solution 2: sum = n * top + T * step, T = 0 + 1 + ... + (n - 1) ----
T = {n: sum(range(n)) for n in range(3, 14)}
assert T == {3: 3, 4: 6, 5: 10, 6: 15, 7: 21, 8: 28, 9: 36, 10: 45, 11: 55, 12: 66, 13: 78}
assert all(n * t[0] + T[n] * d == 100 for n, d, t in main)
assert [22, 24, 26, 28] in lists and 4 * 22 + 6 * 2 == 100
for n, f in {3: 3, 6: 3, 7: 7, 9: 9, 11: 11, 12: 3, 13: 13}.items():
    assert n % f == 0 and T[n] % f == 0 and 100 % f != 0 and n not in lens(main)
assert all(t[0] + 2 * d == 20 for n, d, t in main if n == 5)

# ---- traps ----
assert 20 - lens(main)[8] == 18  # A
assert 20 - lens(main)[10] == 19  # B
zero = seqs(100, amin=0)  # D: letting a list start at zero adds exactly one
assert len(zero) == 21 and [t for *_, t in zero if t not in lists] == [[0, 10, 20, 30, 40]]
# E: the next step size at each of the four lengths; each list does sum to 100
extra = {(4, 18): -2, (5, 10): 0, (8, 5): -5, (10, 4): -8}
for (n, d), a in extra.items():
    assert sum(a + k * d for k in range(n)) == 100 and a <= 0
    s = steps(main, n)
    assert d == s[-1] + (1 if n == 5 else 2)  # next allowed step (parity kept for n = 4, 8, 10)
assert 20 + len(extra) == 24 == 9 + 10 + 3 + 2

# ---- variant: sum 40 ----
var = seqs(40)
assert len(var) == 6 and lens(var) == {4: 3, 5: 3}
assert sum(range(1, 9)) == 36 and sum(range(1, 10)) == 45
assert [n for n in range(3, 9) if 80 % n == 0] == [4, 5, 8]
assert steps(var, 5) == [1, 2, 3] and all(t[2] == 8 for n, _, t in var if n == 5)
assert steps(var, 4) == [2, 4, 6] and all(t[0] + t[-1] == 20 for n, _, t in var if n == 4)
assert sorted(t for *_, t in var) == [[1, 7, 13, 19], [2, 5, 8, 11, 14], [4, 6, 8, 10, 12], [4, 8, 12, 16], [6, 7, 8, 9, 10], [7, 9, 11, 13]]
assert 80 // 8 == 10 and not any(2 * a + 7 * d == 10 for a in range(1, 11) for d in range(1, 11))

# ---- script shape ----
sc = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())["scenes"]
lines = [l for s in sc for l in s["lines"]]
assert len(lines) <= 58 and max(map(len, lines)) <= 96
print(f"all checks pass: 20 (C); variant 6; {len(lines)} lines, longest {max(map(len, lines))}")
