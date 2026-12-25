"""Orders of dimes and quarters making 90 cents (variant 95)."""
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
bank, qid = "amc_practice_amc8_counting_template", "c1-656"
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
def seqs(t):
    if t == 0: return [()]
    return [(c,) + s for c in (10, 25) if c <= t for s in seqs(t - c)]
def piles(t): return {k: (t - 25 * k) // 10 for k in range(t // 25 + 1) if (t - 25 * k) % 10 == 0}   # quarters -> dimes
S = seqs(90); assert len(S) == len(set(S)) == ANS
P = piles(90); assert P == {0: 9, 2: 4}
said("sol1-piles", 1, 90, P[0]); said("sol1-piles", 2, 90 - 25); said("sol1-piles", 3, 2, 50, 90 - 50, P[2]); said("sol1-piles", 4, 3, 90 - 75, 4)
assert 4 * 25 == 100 > 90
said("sol1-piles", 5, len(P), 9, 2, 4)
pos = [tuple(i for i, c in enumerate(s) if c == 25) for s in S if 25 in s]
after = [sum(p[0] == k for p in pos) for k in range(5)]; assert after == [5, 4, 3, 2, 1]
said("sol1-orders", 1, 2 + P[2], 2); said("sol1-orders", 2, 1, after[0]); said("sol1-orders", 3, 2, *after[1:]); said("sol1-orders", 4, *after, len(pos)); said("sol1-orders", 5, len(pos), 1); said("sol1-orders", 6, ANS)
# last coin
d = [s for s in S if s[-1] == 10]; k = [s for s in S if s[-1] == 25]
assert piles(80) == {0: 8, 2: 3} and piles(65) == {1: 4}
two = [s for s in seqs(80) if 25 in s]; pp = [[i for i, c in enumerate(s) if c == 25][0] for s in two]
said("sol2", 1, 80, 8, 2, 3); said("sol2", 2, 8, 1, 2, 5, *[pp.count(i) for i in range(4)], len(two)); said("sol2", 3, len(d))
said("sol2", 4, 65, 1, 4); said("sol2", 5, 5, len(k)); said("sol2", 6, len(d), len(k), ANS)
# traps
said("traps", 0, len(P)); assert len(P) == CH[0]
said("traps", 1, len(pos), 9); assert len(pos) == CH[1]
assert CH[3] == ANS + 1
same = [sum(1 for j in range(i, 6)) for i in range(6)]; assert sum(same) == CH[4] == len(pos) + 6; said("traps", 3, CH[4], P[0]); said("traps", 4, *same)
# variant
Vv = seqs(95); assert piles(95) == {1: 7, 3: 2} and len(Vv) == 18 and 5 * 25 > 95
c = {n: sum(s.count(25) == n for s in Vv) for n in (1, 3)}
said("variant-answer", 0, 1, 3); said("variant-answer", 1, 1, 7, 8, 8, c[1]); said("variant-answer", 2, 3, 2, 5, 2, 5, c[3]); said("variant-answer", 3, 5, c[1], c[3]); said("variant-answer", 4, len(Vv))
print("ok", ANS)
