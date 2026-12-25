"""Verify amc_practice_amc8_number_theory_template:c1-728 and every number the narration states (spoken lists are derived, then matched against the script)."""
import json, os, subprocess
from itertools import permutations, combinations, combinations_with_replacement as cwr, product
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(D + "/../../../..")
q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_number_theory_template:c1-728"], capture_output=True, text=True).stdout)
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
def play(ds):
    v = [int("".join(map(str, p))) for p in permutations(ds)]; return max(v) - min(v)
def answers(top): return {play(s): None for s in combinations(range(1, top + 1), 3)}
A, V = sorted(answers(9)), sorted(answers(7))
check(len(A), len(V)); assert (len(A), len(V)) == (7, 5)
assert play((2, 5, 7)) == 752 - 257 == 495 and play((2, 3, 7)) == 732 - 237 == 495
assert all(play((s, m, b)) == 99 * (b - s) for s, m, b in combinations(range(1, 10), 3))
gaps = lambda t: sorted({b - s for s, m, b in combinations(range(1, t + 1), 3)})
said(lst(gaps(9)), lst(gaps(7))); assert gaps(9) == list(range(2, 9)) and gaps(7) == list(range(2, 7))
assert all(play((1, 2, b)) == 99 * (b - 1) for b in range(3, 10)) and [b - 1 for b in range(3, 10)] == gaps(9)
# columns: hundreds = gap-1, tens = 9, ones = 10-gap
for g, d in zip(gaps(9), A): assert (d // 100, d // 10 % 10, d % 10) == (g - 1, 9, 10 - g)
assert A[0] == 198 and A[-1] == 792 and [d // 100 for d in A] == list(range(1, 8)); said(w(198), w(792))
# traps
two = {b - s for s, b in combinations(range(1, 10), 2)}
assert len(two) == 8 and 8 - 2 == 6 and len(two | {0}) == 9 and len(range(0, 10)) == 10 and max(two) == 8
print("OK", len(A), len(V if "V" in globals() else F if "F" in globals() else O))
