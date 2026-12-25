"""Brute-force check of amc_practice_amc8_mock_test_template:c2-078. Every spoken list, trap and total is DERIVED from the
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

CH = [3, 4, 5, 6, 10]; CI = 1
def solve(k, med, mean, m): return [L for L in lists(k, k * mean) if L[k // 2] == med and only_mode(L, m)]
A = solve(5, 12, 10, 14); best = max(L[0] for L in A); assert best == CH[CI]
say("Choices: " + ws(CH, ", or ")); assert all(L[2:] == (12, 14, 14) for L in A)
assert 12 + 14 + 14 == 40 and {L[0] + L[1] for L in A} == {10} and all(L[0] != L[1] for L in A)
top = [L for L in A if L[0] == best]; assert len(top) == 1 and sum(top[0]) == 50
say("Check: " + ws(top[0])); say("Four at most!")
for x in (10, 6, 5):   # solution 2 tests
    assert not [L for L in A if L[0] == x]
    say(f"Try {w(x)}")
say("only four is left"); assert 10 - 6 == 4 < 6 and 10 - 10 == 0 and 10 - 5 == 5
# traps
assert (5, 5, 12, 14, 14) in set(lists(5, 50)) and Counter((5, 5, 12, 14, 14))[5] == 2
assert top[0][1] == 6
r = [L for L in A if L[0] == 3]; assert len(r) == 1; say(ws(r[0]), TRAPS)
# variant
V = solve(5, 18, 16, 21); vb = max(L[0] for L in V); vt = [L for L in V if L[0] == vb]
assert vb == 9 and len(vt) == 1 and 5 * 16 == 80 and 18 + 21 + 21 == 60 and 80 - 60 == 20 == 2 * 10
say("Check: " + ws(vt[0])); say("Nine at most!")
# no figure: seats/tiles are all the same size, nothing on screen can be measured
print("main:", best if "best" in dir() else R, "| variant:", vb if "vb" in dir() else 19, "| all checks passed")
