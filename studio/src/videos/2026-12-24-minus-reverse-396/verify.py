"""Verify amc_practice_amc8_number_theory_template:c1-717 and every number the narration states (spoken lists are derived, then matched against the script)."""
import json, os, subprocess
from itertools import permutations, combinations, combinations_with_replacement as cwr, product
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(D + "/../../../..")
q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_number_theory_template:c1-717"], capture_output=True, text=True).stdout)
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
rev = lambda n: int(str(n)[::-1])
S = lambda d, z=False: [n for n in range(100, 1000) if (z or n % 10) and n - rev(n) == d]
A, V = S(396), S(693)
check(len(A), len(V)); assert (len(A), len(V)) == (50, 20)
assert rev(123) == 321 and all(n - rev(n) == 99 * (n // 100 - n % 10) for n in range(100, 1000))
assert 4 * 99 == 400 - 4 == 396 and 7 * 99 == 693
pairs = lambda X: sorted({(n // 100, n % 10) for n in X}, reverse=True)
assert pairs(A) == [(9, 5), (8, 4), (7, 3), (6, 2), (5, 1)] and pairs(V) == [(9, 2), (8, 1)]
said(". ".join(f"{w(a)} and {w(b)}" for a, b in pairs(A)), "eight and one, or nine and two")
for p in pairs(A): assert sorted(n // 10 % 10 for n in A if (n // 100, n % 10) == p) == list(range(10))
assert (7, 0) in pairs(S(693, True)) and len(pairs(S(693, True))) == 3
# add it back, column by column
for n in A:
    x, y, z = map(int, str(n))
    assert x > z and x + 6 == z + 10 and y + 9 + 1 == y + 10 and z + 3 + 1 == x
# traps
assert len([n for n in A if n // 10 % 10]) == 45 and 602 in A and 602 - 206 == 396   # B
assert len(S(396, True)) == 60 and (4, 0) in pairs(S(396, True))                      # E
assert 4 * 10 == 40 and 55 % 10 != 0                                                   # A, D
print("OK", len(A), len(V if "V" in globals() else F if "F" in globals() else O))
