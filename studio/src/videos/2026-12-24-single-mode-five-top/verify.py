"""Brute-force check of amc_practice_amc8_mock_test_template:c3-139. Every spoken list, trap and total is DERIVED from the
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

CH = [12, 14, 15, 16, 23]; CI = 2
def solve(k, med, mean, m): return [L for L in lists(k, k * mean) if L[k // 2] == med and only_mode(L, m)]
A = solve(5, 7, 8, 5); best = max(L[-1] for L in A); assert best == CH[CI]
say("Choices: " + ws(CH, ", or ")); assert all(L[:3] == (5, 5, 7) for L in A) and 5 + 5 + 7 == 17 and 40 - 17 == 23
assert min(L[3] for L in A) == 8 and 23 - 8 == 15
top = [L for L in A if L[-1] == best]; assert len(top) == 1 and sum(top[0]) == 40
say("Check: " + ws(top[0])); say("Fifteen at most!")
# solution 2: balance around 8
below = [8 - x for x in top[0] if x < 8]; assert below == [3, 3, 1] and sum(below) == 7 and 8 + 7 == best
say("Three plus three plus one is seven below")
assert all(L[-1] == 15 - (L[3] - 8) for L in A)   # more in seat four, less at the top
# traps
assert 5 + 5 + 7 + 7 + 16 == 40 and not only_mode((5, 5, 7, 7, 16), 5); assert not [L for L in A if L[-1] in (16, 23)]
for x in (14, 12):
    r = [L for L in A if L[-1] == x]; assert len(r) == 1; say(ws(r[0]), TRAPS)
# variant
V = solve(5, 9, 11, 6); vb = max(L[-1] for L in V); vt = [L for L in V if L[-1] == vb]
assert vb == 24 and len(vt) == 1 and 5 * 11 == 55 and 6 + 6 + 9 == 21 and 55 - 21 == 34 and 34 - 10 == 24
say("Check: " + ws(vt[0])); say("Twenty-four at most!")
# no figure: seats/tiles are all the same size, nothing on screen can be measured
print("main:", best if "best" in dir() else R, "| variant:", vb if "vb" in dir() else 19, "| all checks passed")
