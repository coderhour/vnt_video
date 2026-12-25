"""Right/up paths to (5,3) with no two ups in a row (variant (6,2))."""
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
bank, qid = "amc_practice_amc8_mock_test_template", "c2-269"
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
def paths(r, u, rule=True):
    n = r + u; out = []
    for c in combinations(range(n), u):
        if not rule or all(b - a > 1 for a, b in zip(c, c[1:])): out.append(c)
    return out
P = paths(5, 3); assert len(P) == ANS
# the lines (x-coordinates) where the ups happen: up number k at spot p has x = p - k
L = sorted(tuple(p - k for k, p in enumerate(c)) for c in P); assert L == list(combinations(range(6), 3))
said("asked", 0, 8, 5, 3); said("sol1-gaps", 2, 1, 4, 1, 6); said("sol1-count", 0, 6, 5, 4); said("sol1-count", 1, 6, 5, 4, 120); assert 6 * 5 * 4 == 120 == len(list(permutations(range(6), 3)))
said("sol1-count", 2, 3, 3, 2, 1, 6); said("sol1-count", 3, 6, 120, 6); said("sol1-count", 4, ANS); assert 120 // 6 == ANS
first = [sum(t[0] == k for t in L) for k in range(6)]; assert first == [10, 6, 3, 1, 0, 0]
sec = lambda a: [sum(t[0] == a and t[1] == k for t in L) for k in range(a + 1, 5)]
assert sec(0) == [4, 3, 2, 1] and sec(1) == [3, 2, 1] and sec(2) == [2, 1] and sec(3) == [1]
said("sol2", 3, 1, sec(0)[0], 2, sec(0)[1], *sec(0)[2:], first[0]); said("sol2", 4, 1, 2, 5, *sec(1), first[1]); said("sol2", 5, 2, *sec(2), first[2], 3, first[3]); said("sol2", 6, *first[:4], ANS)
assert CH == [comb(5, 3), comb(6, 2), comb(6, 3), comb(7, 3), len(paths(5, 3, False))]
said("traps", 0, CH[4], 5, 3); said("traps", 1, CH[3], 7, 5, 6); said("traps", 2, CH[0], 5); said("traps", 4, CH[1], 2, 3, 3)
Q = paths(6, 2); assert len(Q) == 21 == 42 // 2 == 7 * 6 // 2
said("variant-answer", 0, 6, 1, 5, 1, 7); said("variant-answer", 1, 2, 2, 7, 6, 7, 6, 42); said("variant-answer", 2, 42); said("variant-answer", 3, len(Q))
print("ok", ANS)
