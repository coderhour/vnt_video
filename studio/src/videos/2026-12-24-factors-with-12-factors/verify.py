"""Verify 2026-12-24-factors-with-12-factors: factors of 12^6 with exactly 12 factors = 5 (B). Variant (20^5, ten factors): 3."""
import json, subprocess, os
from math import comb, prod, pi, hypot
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def nums(q):
    return [c.replace(r"\(", "").replace(r"\)", "") for c in q["choices"]]

def nf(n):
    c, d = 0, 1
    while d * d <= n:
        if n % d == 0: c += 1 + (d * d != n)
        d += 1
    return c
def facs(n):
    return sorted({x for d in range(1, int(n ** .5) + 2) if n % d == 0 for x in (d, n // d)})
q = bank("amc_practice_amc8_mixed_template:c1-398")
CH = [int(x) for x in nums(q)]
N = 12 ** 6
assert N == 2985984 == 2 ** 12 * 3 ** 6 and 2.9e6 < N < 3e6
hit = [d for d in facs(N) if nf(d) == 12]
assert CH == [4, 5, 6, 7, 10] and q["correct_index"] == 1 and len(hit) == CH[1] == 5
assert hit == [72, 96, 108, 486, 2048]
assert facs(12) == [1, 2, 3, 4, 6, 12] and 12 == 2 * 2 * 3 and (2 + 1) * (1 + 1) == 6
# solution 1: shapes of 12 (factors > 1)
def shapes(n, m=None):
    m = m or n
    return [[]] if n == 1 else [[f] + r for f in range(min(n, m), 1, -1) if n % f == 0 for r in shapes(n // f, f)]
assert shapes(12) == [[12], [6, 2], [4, 3], [3, 2, 2]]
assert 2 ** 11 == 2048 and N % 2 ** 11 == 0 and N % 3 ** 11 != 0
assert 2 ** 5 * 3 == 96 and 2 * 3 ** 5 == 486 and 2 ** 3 * 3 ** 2 == 72 and 2 ** 2 * 3 ** 3 == 108
assert 1 + 2 + 2 == 5
# solution 2: threes number 1..7 must divide 12, partner = twos number
ok = [t for t in range(1, 8) if 12 % t == 0]
assert ok == [1, 2, 3, 4, 6] and [12 // t for t in ok] == [12, 6, 4, 3, 2] and max(12 // t for t in ok) - 1 == 11 <= 12
assert sorted(2 ** (12 // t - 1) * 3 ** (t - 1) for t in ok) == hit
# traps
assert len([d for d in hit if d % 3 == 0]) == CH[0]                               # A no-threes case left out
assert sum(12 % t == 0 for t in range(1, 14)) == CH[2] and nf(3 ** 11) == 12       # C 3^11 counted as well
assert len(range(0, 7)) == CH[3] and [t for t in range(1, 8) if 12 % t] == [5, 7] and (4 + 1, 6 + 1) == (5, 7)  # D
# E: "factors come in pairs, so double the five"; but 72's partner N / 72 = 2^9 * 3^4 has 50 factors (and no hit's partner is a hit)
assert 2 * len(hit) == CH[4] and 72 in hit and N // 72 == 2 ** 9 * 3 ** 4 and nf(N // 72) == (9 + 1) * (4 + 1) == 50
assert not any(N // d in hit for d in hit)
# variant
M = 20 ** 5
v = [d for d in facs(M) if nf(d) == 10]
assert M == 2 ** 10 * 5 ** 5 and v == [80, 512, 1250] and shapes(10) == [[10], [5, 2]]
assert 2 ** 9 == 512 and M % 5 ** 9 and 2 ** 4 * 5 == 80 and 2 * 5 ** 4 == 1250 and 1 + 2 == len(v) == 3
print("ok: 5 (B)", hit, "; variant 3", v)
