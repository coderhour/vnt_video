"""Verify amc_practice_amc8_mock_test_template:c2-406 and every number the narration states (spoken lists are derived, then matched against the script)."""
import json, os, subprocess
from itertools import permutations, combinations, combinations_with_replacement as cwr, product
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(D + "/../../../..")
q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_mock_test_template:c2-406"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
T = " ".join(l for s in json.load(open(D + "/narration.json"))["scenes"] for l in s["lines"]).lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def said(*frags):
    for f in frags: assert f in T, f
def lst(xs, last=""): xs = [w(x) for x in xs]; return ", ".join(xs[:-1]) + (last or ", ") + xs[-1]
def check(ans, var):
    assert choices[q["correct_index"]] == ans
    said(lst(choices, ", or "), w(ans) + " ", w(var) + " ")
dig = lambda n: [int(c) for c in str(n)]
def nums(par, d): return [n for n in range(100, 1000) if n % d == 0 and all(x % 2 == par for x in dig(n))]
A, O = nums(0, 9), nums(1, 9)
check(len(A), len(O)); assert (len(A), len(O)) == (10, 11)
assert 228 % 9 != 0 and all(x % 2 == 0 for x in dig(228))
# sums
assert 3 * 8 == 24 and all((sum(p) % 2 == 0) for p in product(range(0, 9, 2), repeat=3))
assert {sum(dig(n)) for n in A} == {18}
sets = {}
for n in A: sets.setdefault(tuple(sorted(dig(n))), []).append(n)
assert {k: len(v) for k, v in sets.items()} == {(2, 8, 8): 3, (4, 6, 8): 6, (6, 6, 6): 1}
for k in sets: said(lst(k))
assert [s for s in cwr(range(0, 9, 2), 3) if sum(s) == 18] == sorted(sets) and all(0 not in s for s in sets)
# by largest digit
rest = lambda big, tot, ds: [(a, b) for a in ds for b in ds if big >= a >= b and a + b == tot - big]
E = range(0, 9, 2)
assert rest(8, 18, E) == [(6, 4), (8, 2)] and rest(6, 18, E) == [(6, 6)] and rest(4, 18, E) == [] and 4 * 3 == 12
# by first digit
by = {h: [divmod(n % 100, 10) for n in A if n // 100 == h] for h in (2, 4, 6, 8)}
assert [len(v) for v in by.values()] == [1, 2, 3, 4]
for h, v in by.items():
    for a, b in v: assert a + b == 18 - h; said(f"{w(a)} and {w(b)}")
    said(f"first digit {w(h)}")
# traps: B forgot 666; D 666 three times; A too small; E too big
assert 10 - len(sets[(6, 6, 6)]) == 9 and 3 + 6 + 3 == 12 and 3 + 6 == 9 > 8 and 15 > 3 + 6 + 1
# variant
vs = {}
for n in O: vs.setdefault(tuple(sorted(dig(n))), []).append(n)
assert {k: len(v) for k, v in vs.items()} == {(1, 1, 7): 3, (1, 3, 5): 6, (3, 3, 3): 1, (9, 9, 9): 1}
assert {sum(k) for k in vs} == {9, 27}
Od = range(1, 10, 2)
assert rest(9, 9, Od) == [] and rest(7, 9, Od) == [(1, 1)] and rest(5, 9, Od) == [(3, 1)] and rest(3, 9, Od) == [(3, 3)] and rest(1, 9, Od) == [] and 1 + 1 + 1 == 3
print("OK", len(A), len(V if "V" in globals() else F if "F" in globals() else O))
