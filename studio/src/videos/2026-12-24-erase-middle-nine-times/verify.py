"""Verify amc_practice_amc8_number_theory_template:c1-741 and every number the narration states (spoken lists are derived, then matched against the script)."""
import json, os, subprocess
from itertools import permutations, combinations, combinations_with_replacement as cwr, product
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(D + "/../../../..")
q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_number_theory_template:c1-741"], capture_output=True, text=True).stdout)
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
er = lambda n: n // 100 * 10 + n % 10
A = [n for n in range(100, 1000) if n == 9 * er(n)]; V = [n for n in range(100, 1000) if n == 11 * er(n)]
check(len(A), len(V)); assert A == [135, 225, 315, 405] and len(V) == 45
for n in A: said(w(n))
assert er(234) == 24 and 9 * 24 == 216 != 234
# last digits
assert [d for d in range(10) if 9 * d % 10 == d] == [0, 5]
said("one gives nine. two gives eighteen. three gives twenty-seven. four gives thirty-six")
said(lst([9 * d for d in range(6, 10)], " and ")); assert [9 * d for d in range(1, 6)] == [9, 18, 27, 36, 45]
# first digit: 9k = 10k - k; keeps the first digit?
keep = lambda k: 9 * k // 100 == k // 10
assert not any(keep(k) for k in range(10, 100, 10)) and [k for k in range(15, 100, 10) if keep(k)] == [15, 25, 35, 45]
assert all((9 * k in A) == (keep(k) and 9 * k % 10 == k % 10 and 9 * k >= 100) for k in range(10, 100))
assert 150 - 15 == 135 and 250 - 25 == 225 and 9 * 35 == 315 and 9 * 45 == 405 and 550 - 55 == 495 and 200 - 20 == 180
# equation
for a, b, c in product(range(1, 10), range(10), range(10)):
    n = 100 * a + 10 * b + c
    assert (n == 9 * er(n)) == (5 * (a + b) == 4 * c) == (c == 5 and a + b == 4)
    assert (n == 11 * er(n)) == (b == a + c)
# traps
assert [n for n in A if n // 10 % 10 != 0] == [135, 225, 315]                    # B
assert 9 * 55 == 495 and er(495) == 45 and len(A) + 1 == 5                        # D
assert len([k for k in range(10, 100) if k % 10 == 5 and 9 * k % 10 == 5]) == 9   # E (15..95)
# variant
assert er(132) == 12 and 11 * 12 == 132
row = [len([n for n in V if n // 100 == a]) for a in range(1, 10)]; assert row == list(range(9, 0, -1)) and sum(row) == 45
assert sorted(n % 10 for n in V if n // 100 == 1) == list(range(9))
print("OK", len(A), len(V if "V" in globals() else F if "F" in globals() else O))
