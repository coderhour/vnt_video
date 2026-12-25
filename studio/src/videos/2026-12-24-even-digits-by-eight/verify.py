"""Verify amc_practice_amc8_number_theory_template:c1-088 and every number the narration states (spoken lists are derived, then matched against the script)."""
import json, os, subprocess
from itertools import permutations, combinations, combinations_with_replacement as cwr, product
D = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(D + "/../../../..")
q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_number_theory_template:c1-088"], capture_output=True, text=True).stdout)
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
ev = lambda n, k: all(int(c) % 2 == 0 for c in str(n).zfill(k))
A = [n for n in range(100, 1000) if ev(n, 3) and n % 8 == 0]
F = [n for n in range(1000, 10000) if ev(n, 4) and n % 8 == 0]
check(len(A), len(F)); assert (len(A), len(F)) == (32, 160)
assert 248 in A and 248 == 31 * 8 and ev(246, 3) and 246 % 8
assert 200 == 25 * 8 and all(h * 100 % 8 == 0 for h in (2, 4, 6, 8))
M = list(range(0, 100, 8)); assert M[-1] == 96
said(lst(M[1:7]), lst(M[7:], ", and "))
out = [m for m in M if not ev(m, 2)]; end = [m for m in M if ev(m, 2)]
said(lst(out, " and ")); assert out == [16, 32, 56, 72, 96] and end == [0, 8, 24, 40, 48, 64, 80, 88]
assert all({n % 100 for n in A if n // 100 == h} == set(end) for h in (2, 4, 6, 8))
# halving
assert 248 // 2 == 124
H = [n // 2 for n in A]; assert all(set(str(h)) <= set("01234") for h in H)
assert sorted(H) == [n for n in range(100, 1000) if set(str(n)) <= set("01234") and n % 4 == 0]
he = sorted({h % 100 for h in H}); assert he == [0, 4, 12, 20, 24, 32, 40, 44]; said("zero zero, zero four, " + lst(he[2:]))
assert {h // 100 for h in H} == {1, 2, 3, 4} and all((n % 8 == 0) == (n // 2 % 4 == 0) for n in range(0, 1000, 2))
# traps
assert len(end) == 8                                                             # A: one hundreds digit
assert len([n for n in range(1000) if ev(n, 3) and n % 8 == 0]) == 40            # D: hundreds digit 0 allowed
nz = [e for e in end if "0" not in str(e).zfill(2)]; assert len(nz) == 4 and 4 * len(nz) == 16  # B
assert 208 in A and 208 == 26 * 8
four = [n for n in range(100, 1000) if ev(n, 3) and n % 4 == 0]; assert len(four) == 60 and 204 in four and 204 % 8  # E
# variant + recap
assert 1000 == 125 * 8 and {n // 1000 for n in F} == {2, 4, 6, 8} and {n // 100 % 10 for n in F} == {0, 2, 4, 6, 8}
assert 4 * 5 * 8 == 160 and len([n for n in range(100, 1000) if ev(n, 3)]) == 100
print("OK", len(A), len(V if "V" in globals() else F if "F" in globals() else O))
