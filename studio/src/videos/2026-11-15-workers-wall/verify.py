"""Verify 2026-11-15-workers-wall (amc_practice_amc8_arithmetic_template:c2-037).

n workers finish a wall in d days. With n-3 workers it takes d+4 days; with n-5 workers, d+10 days.
Total work n*d (worker-days) is fixed. Answer: n = 9 (choice D, index 3).
"""
import json
import subprocess
from fractions import Fraction as F

CHOICES = [4, 6, 8, 9, 12]
CORRECT_INDEX = 3


def solve(a, b, c, e):
    """All (n, d) with n*d = (n-a)(d+b) = (n-c)(d+e), n > c, d > 0 (exact rationals, n integer)."""
    out = []
    for n in range(c + 1, 500):
        # strip rule for clue 1: a*d = b*(n-a)
        d = F(b * (n - a), a)
        if d > 0 and n * d == (n - c) * (d + e) and n * d == (n - a) * (d + b):
            out.append((n, d))
    return out


# --- 1. answer, brute force over crew sizes (days may be any positive rational)
sols = solve(3, 4, 5, 10)
assert sols == [(9, 8)], sols
n, d = sols[0]
assert CHOICES.index(n) == CORRECT_INDEX
print("answer: n =", n, "workers, d =", d, "days, work =", n * d, "worker-days")

# cross-check against the bank's correct_index if the bank is reachable
try:
    q = json.loads(subprocess.run(
        ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
         "amc_practice_amc8_arithmetic_template:c2-037"],
        capture_output=True, text=True, cwd="/home/brad/code/vnt_video", check=True).stdout)
    assert q["correct_index"] == CORRECT_INDEX
    assert [int(c.strip("\\()")) for c in q["choices"]] == CHOICES
    print("bank: correct_index", q["correct_index"], "matches")
except (FileNotFoundError, subprocess.CalledProcessError, json.JSONDecodeError) as ex:
    print("bank check skipped:", ex)

# --- 2. Solution 1: the work rectangle (lost strip = added strip)
assert n * d == 72
assert 3 * d == 4 * (n - 3) == 24          # clue 1: 3 x d lost, (n-3) x 4 added
assert 5 * d == 10 * (n - 5) == 40         # clue 2: 5 x d lost, (n-5) x 10 added
assert d == 2 * (n - 5)                    # divide by 5
assert 6 * (n - 5) == 4 * (n - 3)          # substitute: 3d = 3*2(n-5) = 6(n-5)
assert 6 * n - 30 == 4 * n - 12 == 24      # expand
assert 2 * n == 18                         # -4n, +30
assert (n - 3) * (d + 4) == 6 * 12 == 72   # check
assert (n - 5) * (d + 10) == 4 * 18 == 72
print("solution 1 ok: 3d = 4(n-3), d = 2(n-5), 6n-30 = 4n-12, 2n = 18")

# --- 3. Solution 2: test the choices; days from clue 2 (d = 2(n-5)), then check clue 1
table = {}
for c in CHOICES:
    if c <= 5:
        table[c] = None                    # can't send 5 workers home
        continue
    dc = 2 * (c - 5)
    table[c] = (dc, c * dc, (c - 3) * (dc + 4))
assert table == {4: None, 6: (2, 12, 18), 8: (6, 48, 50), 9: (8, 72, 72), 12: (14, 168, 162)}, table
for c, row in table.items():
    if row:
        assert (c - 5) * (row[0] + 10) == row[1]   # clue 2 holds by construction
        assert (row[1] == row[2]) == (c == 9)
print("solution 2 table ok:", table)

# --- 4. Traps
assert n - 5 == 4      # A: crew after five go home
assert n - 3 == 6      # B: crew after three go home
assert d == 8          # C: days, not workers
# E: 12 fits clue 1 alone (d = 12 from 3d = 4(n-3)) but fails clue 2
dE = F(4 * (12 - 3), 3)
assert dE == 12 and 12 * 12 == 144 and 9 * 16 == 144
assert 7 * 22 == 154 != 144
print("traps ok: 4 = n-5, 6 = n-3, 8 = d, 12 passes clue 1 (144 = 9x16) but fails clue 2 (7x22 = 154)")

# --- 5. Variant: 2 fewer -> 2 more days; 6 fewer -> 12 more days
vs = solve(2, 2, 6, 12)
assert vs == [(10, 8)], vs
vn, vd = vs[0]
assert 2 * vd == 2 * (vn - 2) and vd == vn - 2           # clue 1 strip
assert 6 * vd == 12 * (vn - 6) and vd == 2 * (vn - 6)    # clue 2 strip
assert vn - 2 == 2 * vn - 12                              # n - 2 = 2n - 12
assert vn * vd == 80 and (vn - 2) * (vd + 2) == 8 * 10 == 80 and (vn - 6) * (vd + 12) == 4 * 20 == 80
print("variant ok: n =", vn, "workers, d =", vd, "days, 80 worker-days")
print("ALL CHECKS PASS")
