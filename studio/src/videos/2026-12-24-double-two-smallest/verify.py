"""Brute-force check of amc_practice_amc8_mixed_template:c1-206. Every spoken list, trap and total is DERIVED from the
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

CH = [33, 34, 35, 37, 40]; CI = 2
def solve(k, mean, new): return [L for L in lists(k, k * mean, distinct=True) if sum(L) + L[0] + L[1] == k * new]
A = solve(5, 12, 14); best = max(L[-1] for L in A); assert best == CH[CI]
assert 5 * 14 - 5 * 12 == 10 and {L[0] + L[1] for L in A} == {10}
say("Choices: " + ws(CH, ", or "))
top = [L for L in A if L[-1] == best]; assert top == [(4, 6, 7, 8, 35)]
t = top[0]; say(" plus ".join(map(w, t[:4])) + " is " + w(sum(t[:4]))); assert 60 - sum(t[:4]) == 35
say(w(best) + " at most!"); assert 8 + 12 + 7 + 8 + 35 == 70 and (2 * t[0], 2 * t[1]) == (8, 12)
# solution 2: the full pair list, and the best largest for each pair
pairs = [(a, 10 - a) for a in range(1, 10) if a < 10 - a]; assert {L[:2] for L in A} == set(pairs)
say(", ".join(f"{w(a)} and {w(b)}" for a, b in pairs))
for a, b in pairs:
    m = max((L for L in A if L[:2] == (a, b)), key=lambda L: L[-1])
    assert m[2:4] == (b + 1, b + 2); say(f"After {w(b)} come {w(b + 1)} and {w(b + 2)}" if b != 6 else "After six, seven and eight come next"); say(w(m[-1]))
    print(a, b, m)
# traps
assert 60 - (5 + 5 + 6 + 7) == 37; say("five and five, then six and seven", TRAPS)
assert 60 - 40 == 20 and 20 - 10 == 10 and min(L[2] + L[3] for L in A) == 7 + 8 == 15 > 10
assert min(L[2] for L in A) == 7 and min(L[3] for L in A) == 8
for x in (34, 33): say(ws(min((L for L in A if L[-1] == x), key=lambda L: -L[0] if x == 34 else L[0])), TRAPS)
assert not [L for L in A if L[-1] in (37, 40)]
# variant
V = solve(5, 15, 18); vb = max(L[-1] for L in V); vt = [L for L in V if L[-1] == vb]
assert vb == 41 and vt == [(7, 8, 9, 10, 41)] and 5 * 18 - 5 * 15 == 15
say(" plus ".join(map(w, vt[0][:4])) + " is " + w(sum(vt[0][:4]))); assert 75 - 34 == 41; say(w(vb) + " at most!")
# no figure: seats/tiles are all the same size, nothing on screen can be measured
print("main:", best if "best" in dir() else R, "| variant:", vb if "vb" in dir() else 19, "| all checks passed")
