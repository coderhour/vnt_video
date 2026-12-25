"""Verify 2026-12-24-light-hides-its-number (amc_practice_amc8_number_theory_template:c1-368)."""
import json, os, re
from itertools import combinations, permutations, product
from math import lcm, prod
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, QID = "amc_practice_amc8_number_theory_template:c1-368".split(":")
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

def meet(a, n):
    """first moment after 0 when both blink, by simulation"""
    t = a
    while t % n: t += a
    return t
def works(a, T): return [n for n in range(1, 4*T) if meet(a, n) == T]
N = works(12, 36); assert N == [9, 18, 36] and len(N) == OK == 3
div = lambda T: [d for d in range(1, T+1) if T % d == 0]
D = div(36); assert len(D) == 9
pairs = [(d, 36 // d) for d in D if d <= 36 // d]; assert pairs == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
soon = [d for d in D if d not in N]
said(seq(soon) + " all divide twelve"); assert all(12 % d == 0 for d in soon) and len(soon) == 6
said("Nine blinks at " + seq(range(9, 37, 9), ", and "))
for n in N: assert 12 % n and 24 % n
assert 36 == 2*2*3*3 and 12 == 2*2*3 and 36 == 9*4 and N == [9*d for d in div(4)] == [9*1, 9*2, 9*4]
assert all(lcm(12, n) == 36 for n in N)
# traps
assert CH == [len(N[:1]), len([n for n in N if n != 36]), OK, len(N + [12]), len(D)] and meet(12, 12) == 12
# variant
V, D2 = works(16, 48), div(48)
said("The divisors of forty-eight are " + seq(D2, ", and "))
said("divide sixteen: " + seq([d for d in D2 if 16 % d == 0], ", and "))
said("That leaves " + seq(V, ", and ")); assert V == [d for d in D2 if 16 % d] and all(16 % n and 32 % n for n in V)
assert len(V) == 5; said("Five!")

print("ok", OK)
