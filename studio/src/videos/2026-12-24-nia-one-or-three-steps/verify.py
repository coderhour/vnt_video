"""Climbs of 10 steps by 1 or 3 (variant: 8 steps by 1 or 4)."""
import json, os, re, sys
from fractions import Fraction as F
from itertools import combinations, product, permutations
from math import comb
HERE = os.path.dirname(os.path.abspath(__file__))
def find(o, i):
    if isinstance(o, dict):
        if o.get("id") == i and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = find(v, i)
            if r: return r
bank, qid = "amc_practice_amc8_mock_test_template", "c2-261"
q = find(json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{bank}.json")), qid)
CH = [int(c.strip("\\()")) for c in q["choices"]]; ANS = CH[q["correct_index"]]
SC = {s["id"]: s["lines"] for s in json.load(open(HERE + "/narration.json"))["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
VAL = {w(n): n for n in range(1000)}
PAT = re.compile(r"\b(" + "|".join(sorted(VAL, key=len, reverse=True)) + r")\b")
def said(scene, i, *nums):
    """the DERIVED numbers appear in this order among the numbers spoken in the line"""
    got = [VAL[m] for m in PAT.findall(SC[scene][i].lower())]
    it = iter(got)
    assert all(n in it for n in nums), (scene, i, nums, got)
said("question", -1, *CH)
assert not any(VAL[m] == ANS for s in ("intro", "asked", "try1") for l in SC[s] for m in PAT.findall(l.lower()))
def climbs(n, big):
    if n == 0: return [()]
    return [(b,) + r for b in (1, big) if b <= n for r in climbs(n - b, big)]
W = [len(climbs(n, 3)) for n in range(12)]; assert W[10] == ANS
assert all(W[n] == W[n - 1] + W[n - 3] for n in range(3, 12))
assert sum((3, 3, 3, 1)) == 10; said("asked", 0, 10, 3, 3, 3, 1)
assert W[:3] == [1, 1, 1]
said("sol1-fill", 2, 3, 2, W[2], W[0], W[3])
for i, n in ((3, 4), (4, 6), (5, 8)):
    said("sol1-fill", i, n, W[n - 1], W[n - 3], W[n], n + 1, W[n], W[n - 2], W[n + 1])
said("sol1-fill", 6, 10, 9, 7, W[9], W[7]); said("sol1-fill", 7, ANS)
C = climbs(10, 3); g = [sum(c.count(3) == k for c in C) for k in range(5)]; assert g == [1, 8, 15, 4, 0]
said("sol2", 1, 10, g[0]); said("sol2", 2, 1, 3, 7, 8); said("sol2", 3, 8, g[1]); said("sol2", 4, 2, 6, 4, 6)
pr = [sum(1 for a, b in combinations(range(6), 2) if a == k) for k in range(5)]
assert pr == [5, 4, 3, 2, 1]; said("sol2", 5, 1, pr[0]); said("sol2", 6, 2, *pr[1:], g[2]); said("sol2", 7, 3, 9, 1, 4, g[3]); said("sol2", 8, 4, *g[:4], ANS)
assert CH == [W[8], W[9], g[0] + g[1] + g[2], W[10], W[11]]
said("traps", 0, W[9], 9); said("traps", 1, W[8], 8, 2); said("traps", 2, W[11], 1, W[10], W[8], 11); said("traps", 3, CH[2], 3); said("traps", 4, *g[:3], CH[2], g[3])
X = [len(climbs(n, 4)) for n in range(9)]; assert X[8] == 7 and all(X[n] == X[n - 1] + X[n - 4] for n in range(4, 9)) and X[:4] == [1] * 4
said("variant", 0, 8, 1, 4); said("variant-answer", 2, 4, 1, 1, X[4], 5, 6, 7, X[5], X[6], X[7]); said("variant-answer", 3, 8, 7, 4, X[7], X[4]); said("variant-answer", 4, X[8])
said("sol1-fill", 0, W[0]); said("sol1-fill", 1, 1, 2, W[1]); assert W[1] == W[2]
said("variant-answer", 0, 1, 4); said("variant-answer", 1, 1, 2, 3, X[0])
# the sums add WAYS, never the step numbers (9 + 7, 7 + 4)
for sc, i, steps in (("sol1-fill", 2, (2,)), ("sol1-fill", 6, (9, 7)), ("variant-answer", 3, (7, 4))):
    assert all(f"ways to reach step {w(n)}" in SC[sc][i] for n in steps), (sc, i)
LINES = {l for v in SC.values() for l in v}
assert all(c in LINES for c in json.load(open(HERE + "/narration.json"))["captions"])
print("ok", ANS)
