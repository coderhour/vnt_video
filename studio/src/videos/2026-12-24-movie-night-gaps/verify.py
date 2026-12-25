"""Verify 2026-12-24-movie-night-gaps (amc_practice_amc8_mixed_template:c1-484)."""
import json, os, re
from itertools import combinations, permutations, product
from math import lcm, prod
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, QID = "amc_practice_amc8_mixed_template:c1-484".split(":")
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

ok = lambda s: all(b - a > 1 for a, b in zip(sorted(s), sorted(s)[1:]))
def seatings(n, k): return sum(ok(p) for p in permutations(range(1, n+1), k))
assert seatings(8, 3) == OK == 120 == 6*5*4
E = 8 - 3; assert E == 5 and E + 1 == 6 == 4 + 2
sets = [s for s in combinations(range(1, 9), 3) if ok(s)]
by = {a: [s for s in sets if s[0] == a] for a in range(1, 9)}
assert [len(by[a]) for a in range(1, 9)] == [10, 6, 3, 1, 0, 0, 0, 0] and len(sets) == 20
mid = lambda a: [sum(s[1] == m for s in by[a]) for m in range(a+2, 8) if any(s[1] == m for s in by[a])]
assert mid(1) == [4, 3, 2, 1] and mid(2) == [3, 2, 1] and mid(3) == [2, 1] and by[4] == [(4, 6, 8)]
said("Start with chair two. The middle can be " + seq(sorted({s[1] for s in by[2]}), " or "))
said("the last one can be " + seq([s[2] for s in by[1] if s[1] == 3], " or "))
assert 5 + 2 + 2 == 9 > 8
said("ten plus six plus three plus one is " + say(len(sets)))
assert 3*2*1 == 6 and len(sets) * 6 == OK
assert CH == [len(sets), 5*4*3, OK, 6*6*6, 8*7*6]
# variant
assert seatings(9, 3) == 210 == 7*6*5 and 9 - 3 == 6 and 5 + 2 == 7; said("Two hundred ten!")

print("ok", OK)
