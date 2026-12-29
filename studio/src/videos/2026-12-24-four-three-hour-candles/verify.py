"""Candles of 4 h and 3 h: first = 2 x second after 144 min (variant 5 h and 4 h: 200)."""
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
bank, qid = "amc_practice_amc8_arithmetic_template", "c2-038"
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
def when(a, b, k=2):
    """minutes when a candle lasting a h is k times one lasting b h: 1 - t/a = k(1 - t/b)"""
    return (F(k) - 1) / (F(k, b) - F(1, a)) * 60
assert when(4, 3) == ANS
left = lambda N, h, t: N - F(N, h) * t
assert [m for m in range(0, 180) if left(12, 4, F(m, 60)) == 2 * left(12, 3, F(m, 60))] == [ANS]
said("question", 2, 4, 3); said("sol1-parts", 2, 12, 4, 12 // 4); said("sol1-parts", 3, 12, 3, 12 // 3)
said("sol1-hours", 0, 1, left(12, 4, 1), left(12, 3, 1)); said("sol1-hours", 1, 2, left(12, 4, 2), left(12, 3, 2), 4, 8, 6); said("sol1-hours", 2, 3, left(12, 4, 3), left(12, 3, 3))
apart = lambda N, a, b, t: 2 * left(N, b, t) - left(N, a, t)
said("sol1-zoom", 0, 2, 2 * left(12, 3, 2), left(12, 4, 2), apart(12, 4, 3, 2)); close = apart(12, 4, 3, 0) - apart(12, 4, 3, 1); assert close == 8 - 3 == 5
said("sol1-zoom", 1, 8, 3, close); said("sol1-zoom", 2, 2, 2); assert F(apart(12, 4, 3, 2), close) == F(2, 5)
said("sol1-zoom", 3, 60 // 5, 2, 2 * 12); said("sol1-zoom", 4, 2, 120, 24); said("sol1-zoom", 5, ANS)
said("sol2", 1, 12, 3, 12, 4); said("sol2", 2, 12, 3, 2, 12, 4); said("sol2", 3, 24, 8); said("sol2", 4, 8, 12, 5, 12, 12); assert when(4, 3) / 60 == F(12, 5)
said("sol2", 5, 12, 12, 12, 12 * 12)
assert CH == [90, 120, 144, 150, 180]
said("traps", 0, 120, 2, left(12, 4, 2), left(12, 3, 2)); said("traps", 1, 180, left(12, 4, 3)); said("traps", 2, 150, 2, 3, 2); assert (120 + 180) / 2 == 150
assert left(12, 3, F(3, 2)) == 6 and left(12, 4, F(3, 2)) == F(15, 2); said("traps", 3, 90, 6, 7, 2 * 6)
assert when(5, 4) == 200
said("variant", 1, 5, 4); said("variant-answer", 0, 20, 20 // 5, 20 // 4); assert left(20, 4, 4) == 0; said("variant-answer", 1, 4, 3, left(20, 5, 3), left(20, 4, 3)); said("variant-answer", 2, 5, 10, 8, apart(20, 5, 4, 3))
c2 = apart(20, 5, 4, 0) - apart(20, 5, 4, 1); said("variant-answer", 3, 10, 4, c2); assert F(2, c2) * 60 == 20; said("variant-answer", 4, 2, c2, 20, 3, 20); said("variant-answer", 5, 200)
# before the pause: two full candles, plus one unnamed demo candle (three equal bites); read as either candle, it must not point at the answer
gone = 3 * F(re.search(r"BITE = ([\d.]+)", open(HERE + "/Composition.tsx").read()).group(1)) / 12
for h in (4, 3): assert min(CH, key=lambda c: abs(c - gone * h * 60)) != ANS
print("ok", ANS)
