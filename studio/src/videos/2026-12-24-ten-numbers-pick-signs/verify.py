"""+-1 +-2 ... +-10: how many different results?"""
import json, os, itertools
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + "/narration.json"))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(b, q):
    j = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json"))
    x = next(x for x in (j if isinstance(j, list) else j["questions"]) if x["id"] == q)
    return [c.strip("\\()") for c in x["choices"]], x["correct_index"]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def says(scene, i, *parts):
    "the derived numbers / words are spoken in this order in that line"
    t, p = SC[scene][i].lower(), 0
    for x in parts:
        x = w(x) if isinstance(x, int) else x.lower()
        k = t.find(x, p); assert k >= 0, (scene, i, x, t); p = k + len(x)
def results(n): return sorted({sum(s * k for s, k in zip(sg, range(1, n + 1))) for sg in itertools.product((1, -1), repeat=n)})
r = results(10); ch, ci = bank("number_theory", "c1-864"); M = sum(range(1, 11))
assert int(ch[ci]) == len(r) == 56 and ci == 2 and r == list(range(-M, M + 1, 2)) and M == 55
says("question", 4, *map(int, ch)); says("sol1-start", 0, M); says("sol1-start", 2, 2 * 4, 4)
def greedy(t, n):
    out = []
    for k in range(n, 0, -1):
        if k <= t: out.append(k); t -= k
        else: assert t < k                                    # what is left is smaller than the number that is too big
    return out, t
assert all(greedy(t, 10)[1] == 0 for t in range(M + 1))
g = greedy(38, 10)[0]; assert g == [10, 9, 8, 7, 4]
says("sol1-sums", 1, 38); says("sol1-sums", 2, *g[:4], sum(g[:4]), 38 - sum(g[:4]), 6, 5); says("sol1-sums", 3, 4, 38)
says("sol1-count", 0, 0, M); says("sol1-count", 2, len(r))
# solution 2: the climbing rule always gives +2 and stops only at the top
s = [-1] * 10; seen = []
while True:
    seen.append(sum(a * k for a, k in zip(s, range(1, 11))))
    if -1 not in s: break
    if s[0] < 0: s[0] = 1
    else:
        i = s.index(-1); assert s[i - 1] == 1; s[i - 1], s[i] = -1, 1
assert seen == r
pos = [x for x in r if x > 0]; assert 2 * len(pos) == len(r) and 0 not in r
says("sol2", 0, M, "minus " + w(M)); says("sol2", 6, 1, M, len(pos)); says("sol2", 7, len(pos), len(r)); assert M % 2 == 1 and len(range(1, M + 1, 2)) == len(pos) == (M + 1) // 2
# traps
al = range(-M, M + 1)
assert [len(pos), M, len(r), len(al) - 1, len(al)] == list(map(int, ch))
says("traps", 0, len(pos)); says("traps", 1, M); says("traps", 2, len(al), "minus " + w(M), M); says("traps", 3, len(al) - 1)
v = results(8); assert len(v) == 37 and max(v) == 36 and all(x % 2 == 0 for x in v) and all(greedy(t, 8)[1] == 0 for t in range(37))
says("variant-answer", 0, 8, max(v)); says("variant-answer", 1, 0, max(v)); says("variant-answer", 3, len(v))
print("ok", len(r), len(v))
