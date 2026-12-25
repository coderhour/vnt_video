"""Verify 2026-12-24-five-letters-twins (amc_practice_amc8_counting_template:c1-683)."""
import json, os, re
from itertools import combinations, permutations, product
from math import lcm, prod
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, QID = "amc_practice_amc8_counting_template:c1-683".split(":")
bank = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{BANK}.json"))
q = next(x for x in bank["questions"] if x["id"] == QID)
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
OK = CH[q["correct_index"]]
LINES = [l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
W = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    if n < 20: return W[n]
    if n < 100: return TENS[n // 10] + ("-" + W[n % 10] if n % 10 else "")
    if n < 1000: return W[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
    return say(n // 1000) + " thousand" + (" " + say(n % 1000) if n % 1000 else "")
def seq(ns, last=" and "):
    ns = [say(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]
def said(t):
    """the derived text really is in the script"""
    assert any(t.lower() in l.lower() for l in LINES), "not in narration: " + t
said(seq(CH, ", or "))

def rows(s): return sorted({"".join(p) for p in permutations(s)})
good = lambda r: all(a != b for a, b in zip(r, r[1:]))
touch = lambda r: sum(a == b for a, b in zip(r, r[1:]))
R5 = rows("AABBC"); assert len(R5) == 30 and sum(map(good, R5)) == OK == 12
R4 = rows("AABB"); assert len(R4) == 6 and sum(r[0] == "A" for r in R4) == 3
sp = lambda r: " ".join(r)
g = {k: [r for r in R4 if touch(r) == k] for k in (0, 1, 2)}
for k in g: assert len(g[k]) == 2; said(sp(g[k][0]) + ", and " + sp(g[k][1]) if k < 2 else sp(g[k][0]) + " and " + sp(g[k][1]))
ins = lambda r: sum(good(r[:i] + "C" + r[i:]) for i in range(5))
assert [[ins(r) for r in g[k]] for k in (0, 1, 2)] == [[5, 5], [1, 1], [0, 0]]
def bad(R): return sum("AA" in r for r in R), sum("BB" in r for r in R), sum("AA" in r and "BB" in r for r in R)
a, b, ab = bad(R5); assert (a, b, ab) == (12, 12, 6) and 4*3 == 12 and 3*2*1 == 6 and 5*6 == 30
assert 30 - a - b + ab == OK
assert CH == [30 - a - b, OK, 30 - a, 30 - ab, 30]
# variant
R6 = rows("AABBCD"); a, b, ab = bad(R6)
assert (len(R6), a, b, ab) == (180, 60, 60, 24) and 6*5*6 == 180 and 5*4*3 == 60 and 4*3*2*1 == 24
assert sum(map(good, R6)) == 84 == 180 - 60 - 60 + 24; said("Eighty-four!")

print("ok", OK)
