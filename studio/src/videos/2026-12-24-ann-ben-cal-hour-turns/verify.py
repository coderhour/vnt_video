"""One job, workers taking 1-hour turns (6, 8, 12 h); variant 5 and 4 h."""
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
bank, qid = "amc_practice_amc8_arithmetic_template", "c1-494"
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
def run(hours):
    """simulate exactly; returns (finish in minutes, amount done after each full hour)"""
    done, t, log = F(0), 0, []
    while True:
        r = F(1, hours[t % len(hours)])
        if done + r >= 1: return (t + (1 - done) / r) * 60, log
        done += r; t += 1; log.append(done)
H = (6, 8, 12); m, log = run(H); assert m == ANS
N = 24; p = [N // h for h in H]; assert all(N % h == 0 for h in H); L = [x * N for x in log]
said("question", 1, *H); said("sol1-parts", 1, N, *H); said("sol1-parts", 2, N, 6, p[0]); said("sol1-parts", 3, 8, p[1], 12, p[2])
said("sol1-rounds", 0, *p, L[2], 3); said("sol1-rounds", 1, 2, L[5], 6, N - L[5]); said("sol1-rounds", 2, 9, 3); assert L[5] + 9 > N
said("sol1-rounds", 3, p[0], 7, N - L[6]); assert len(log) == 7
said("sol1-last", 0, p[1], 60, 60 // p[1]); said("sol1-last", 1, 2, 2 * 20); said("sol1-last", 2, 7, 7, 60, 7 * 60, 40); said("sol1-last", 3, ANS)
over = 3 * sum(p); said("sol2", 1, 3, 9, over, over - N); said("sol2", 2, p[2], 8, over - p[2]); assert over - p[2] - N == 1
said("sol2", 3, 1, 60 // p[1]); said("sol2", 4, 8, 8 * 60, 20, 8 * 60 - 20); assert 8 * 60 - 20 == ANS
# traps
assert [420, 440, 460, 480, 500] == CH
assert CH[0] == 7 * 60 and CH[3] == 8 * 60 == F(N, sum(p)) * 3 * 60 and CH[1] == 7 * 60 + 20 and CH[4] == 8 * 60 + 20
said("traps", 0, CH[0], 2); said("traps", 1, CH[3]); said("traps", 2, 9, 3, 24, 8); said("traps", 4, CH[1], 1, 2); said("traps", 5, CH[4], 8, 20)
assert p[0] > p[2] and p[1] > p[2]
# variant
m2, l2 = run((5, 4)); assert m2 == 270 and len(l2) == 4
said("variant", 0, 5, 4); said("variant-answer", 0, 20, 20 // 5, 20 // 4); said("variant-answer", 1, 9, 2, 2, l2[3] * 20, 4); said("variant-answer", 2, 20 - l2[3] * 20, 4); assert F(2, 4) == F(1, 2)
said("variant-answer", 3, 4, 240, 30); said("variant-answer", 4, m2)
print("ok", ANS)
