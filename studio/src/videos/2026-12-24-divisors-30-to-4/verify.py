"""Verify 2026-12-24-divisors-30-to-4: divisors of 30^4 with exactly 20 divisors = 9 (D). Variant (42^3, eight divisors): 7."""
import json, subprocess, os
from math import comb, prod, pi, hypot
from itertools import product, combinations
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    return json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                     capture_output=True, text=True, cwd=ROOT, check=True).stdout)
def nums(q):
    return [c.replace(r"\(", "").replace(r"\)", "") for c in q["choices"]]

def divs(n):
    return sorted({x for d in range(1, int(n ** .5) + 2) if n % d == 0 for x in (d, n // d)})
nd = lambda n: len(divs(n))
q = bank("amc_practice_amc8_number_theory_template:c1-195")
CH = [int(x) for x in nums(q)]
N = 30 ** 4
hit = [d for d in divs(N) if nd(d) == 20]
assert CH == [3, 6, 8, 9, 12] and q["correct_index"] == 3 and len(hit) == CH[3] == 9
assert N == 2 ** 4 * 3 ** 4 * 5 ** 4 and nd(240) == 20 and 240 in hit and 2 ** 4 * 3 * 5 == 240
assert divs(12) == [1, 2, 3, 4, 6, 12] and 12 == 2 * 2 * 3 and (2 + 1) * (1 + 1) == 6
# solution 1: slots 1..5 with product 20
sl = [t for t in product(range(1, 6), repeat=3) if prod(t) == 20]
assert {tuple(sorted(t)) for t in sl} == {(1, 4, 5), (2, 2, 5)}
A = [t for t in sl if 4 in t]; B = [t for t in sl if 2 in t]
assert len(A) == 3 * 2 == 6 and len(B) == 3 and 6 + 3 == len(sl) == 9
assert sorted(2 ** (a - 1) * 3 ** (b - 1) * 5 ** (c - 1) for a, b, c in sl) == hit
# every product of three whole numbers that makes 20 (any size): only these four kinds
allk = {tuple(sorted(t)) for t in product(range(1, 21), repeat=3) if prod(t) == 20}
assert allk == {(1, 1, 20), (1, 2, 10), (1, 4, 5), (2, 2, 5)}
# solution 2: exactly one slot is 5; the others multiply to 4 in three ways
assert all(t.count(5) == 1 for t in sl) and [s for s in range(1, 6) if s % 5 == 0] == [5]
rest = [t for t in product(range(1, 6), repeat=2) if prod(t) == 4]
assert rest == [(1, 4), (2, 2), (4, 1)] and 3 * len(rest) == 9
# traps
assert len(B) == CH[0] and len(A) == CH[1] and 6 + 6 == CH[4]
def ordered(n):   # every ordered way to write n as a product of numbers above 1 (n alone counts)
    return [(n,)] + [(f,) + r for f in range(2, n) if n % f == 0 for r in ordered(n // f)]
kinds = [sum(tuple(sorted(t)) == k for t in ordered(20)) for k in ((20,), (2, 10), (4, 5), (2, 2, 5))]
assert kinds == [1, 2, 2, 3] and sum(kinds) == len(ordered(20)) == CH[2] == 8   # C
assert 10 > 5 and 20 > 5   # neither fits a slot of 1 to 5
# variant
M = 42 ** 3
v = [d for d in divs(M) if nd(d) == 8]
sv = [t for t in product(range(1, 5), repeat=3) if prod(t) == 8]
assert M == 2 ** 3 * 3 ** 3 * 7 ** 3 and len(v) == len(sv) == 7 and 42 in v
assert sum(sorted(t) == [1, 2, 4] for t in sv) == 3 * 2 == 6 and sv.count((2, 2, 2)) == 1 and 6 + 1 == 7
print("ok: 9 (D)", hit, "; variant 7", v)
