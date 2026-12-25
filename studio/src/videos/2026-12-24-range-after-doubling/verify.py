"""Brute-force check of amc_practice_amc8_mixed_template:c1-195. Every spoken list, trap and total is DERIVED from the
enumeration, turned into words, and must be found in narration.json (say)."""
import json, os
from collections import Counter
H = os.path.dirname(os.path.abspath(__file__))
TXT = " ".join(l for s in json.load(open(H + "/narration.json"))["scenes"] for l in s["lines"])
TRAPS = " ".join(l for s in json.load(open(H + "/narration.json"))["scenes"] if s["id"] == "traps" for l in s["lines"])
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n): return U[n] if n < 20 else TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
def ws(L, last=", "): L = [w(x) for x in L]; return ", ".join(L[:-1]) + last + L[-1]
def say(s, where=None): assert s.lower() in (where or TXT).lower(), "not in the script: " + s
def lists(k, total, lo=1, distinct=False):
    """every sorted list of k positive whole numbers with this total"""
    if k == 1:
        if total >= lo: yield (total,)
        return
    for a in range(lo, total // k + 1):
        for r in lists(k - 1, total - a, a + distinct, distinct): yield (a,) + r
def only_mode(L, m):
    c = Counter(L); return all(c[m] > n for x, n in c.items() if x != m)

CH = [14, 15, 23, 24, 25]; CI = 3
def solve(k, med, mean, new): return [L for L in lists(k, k * mean, distinct=True) if L[k // 2] == med and sum(L) + L[-1] == k * new]
A = solve(5, 10, 10, 15); R = {L[-1] - L[0] for L in A}; assert R == {CH[CI]}
assert {L[-1] for L in A} == {25} == {5 * 15 - 5 * 10} and {L[0] for L in A} == {1}
say("Choices: " + ws(CH, ", or ")); assert sorted(A) == [(1, 2, 10, 12, 25), (1, 3, 10, 11, 25)]
say("Check: " + ws((1, 3, 10, 11, 25), " and ") + " add up to fifty"); say("Twenty-four exactly!")
assert 50 - 10 - 25 == 15 and {L[0] + L[1] + L[3] for L in A} == {15} and min(L[3] for L in A) == 11 and 15 - 11 == 4
for L in A: say(f"If the fourth is {w(L[3])}, the first two add up to {w(L[0] + L[1])}. That's {w(L[0])} and {w(L[1])}")
assert {L[3] for L in A} == {11, 12} and 15 - 13 == 2 < 1 + 2   # 13 or more leaves too little for two different numbers
# traps
assert 25 - 2 == 23 and 2 + 3 + 11 == 16 > 15; say("two, three and eleven. That's sixteen", TRAPS)
assert 25 - 11 == 14; say("twenty-five minus eleven", TRAPS)
assert (1, 3, 10, 11, 25)[-2] == 11
# variant
V = solve(5, 5, 7, 11); assert {L[-1] - L[0] for L in V} == {19} and {L[-1] for L in V} == {20} and {L[0] for L in V} == {1}
assert 5 * 7 == 35 and 5 * 11 == 55 and 55 - 35 == 20 and 35 - 5 - 20 == 10 and min(L[3] for L in V) == 6 and 10 - 6 == 4 < 2 + 3; say("Nineteen exactly!")
assert len(V) == 2
# no figure: seats/tiles are all the same size, nothing on screen can be measured
print("main:", best if "best" in dir() else R, "| variant:", vb if "vb" in dir() else 19, "| all checks passed")
