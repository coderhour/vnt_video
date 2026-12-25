"""Brute-force check of amc_practice_amc8_mixed_template:c1-194. Every spoken list, trap and total is DERIVED from the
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

CH = [19, 20, 21, 22, 25]; CI = 2
def solve(k, mean, rest): return [L for L in lists(k, k * mean, distinct=True) if sum(L[:-1]) == (k - 1) * rest]
A = solve(5, 10, 7); assert A
best = max(L[-2] for L in A); assert best == CH[CI]
assert {L[-1] for L in A} == {22} and 5 * 10 - 4 * 7 == 22
say("Choices: " + ws(CH, ", or "))
say(f"{w(50)} minus {w(28)}, which is {w(22)}")
small = (1, 2, 3); assert min(sum(L[:3]) for L in lists(4, 28, distinct=True)) == sum(small) == 6 and 28 - 6 == 22
say("one, two and three. They add up to six"); say("twenty-eight minus six, twenty-two")
top = [L for L in A if L[-2] == best]; assert len(top) == 1 and sum(top[0]) == 50
say(ws(top[0])); say(f"minus {w(best)}, {w(28 - best)}"); say(w(best) + " at most!")
# traps
assert 28 - 1 - 2 == 25 and 25 > 22; say("if you took only one and two away from twenty-eight", TRAPS)
for t in (20, 19):   # real lists, not the greatest
    say(ws(max(L for L in A if L[-2] == t)), TRAPS)
assert not [L for L in A if L[-2] in (22, 25)] and 28 - sum(small) == 22
# variant
V = solve(6, 5, 4); vb = max(L[-2] for L in V); assert vb == 9 and {L[-1] for L in V} == {10}
assert 6 * 5 == 30 and 5 * 4 == 20 and 30 - 20 == 10 and 20 - (1 + 2 + 3 + 4) == 10; vt = [L for L in V if L[-2] == vb]; assert len(vt) == 1 and sum(vt[0]) == 30
say("Check: " + ws(vt[0], " and ") + " add up to thirty"); say(w(vb) + " at most!")
# no figure: seats/tiles are all the same size, nothing on screen can be measured
print("main:", best if "best" in dir() else R, "| variant:", vb if "vb" in dir() else 19, "| all checks passed")
