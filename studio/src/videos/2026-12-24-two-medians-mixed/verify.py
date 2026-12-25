"""Two five-number lists, medians 10 and 20, mixed: which value cannot be the median?"""
import json, os, sys
from itertools import combinations, combinations_with_replacement as cwr
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "../../../../.claude/skills/math-explainer/scripts"))
import tts
_n = json.load(open(D + "/narration.json"))
C = {f"{s['id']}:{i}": _n.get("captions", {}).get(l) or tts.caption(l, True) for s in _n["scenes"] for i, l in enumerate(s["lines"], 1)}
def said(key, *parts):  # derived text must be in the caption of that line (scene:1-based line)
    for p in parts: assert str(p) in C[key], (key, str(p), C[key])
def lst(xs, last=None):
    xs = [str(x) for x in xs]
    return ", ".join(xs) if not last else ", ".join(xs[:-1]) + f" {last} " + xs[-1]

from fractions import Fraction as F
def med(l):
    l = sorted(l); n = len(l); return l[n//2] if n % 2 else F(l[n//2-1] + l[n//2], 2)
choices = [9, 10, 15, 18, 20]
said("question:5", "9, 10, 15, 18, or 20")
# brute force: every pair of lists over a grid holding values below / at / between / above the medians
def lists(n, m, V): return [c for c in cwr(V, n) if c[n//2] == m]
V = [0, 8, 9, 10, 15, 18, 20, 25]
A, B = lists(5, 10, V), lists(5, 20, V)
seen = {med(a + b) for a in A for b in B}
assert [c for c in choices if c not in seen] == [9] and choices.index(9) == 0
assert min(seen) == 10 and max(seen) == 20
assert max(sum(x < 10 for x in a) for a in A) == 2 and max(sum(x < 10 for x in b) for b in B) == 2
assert min(sum(x >= 10 for x in a) for a in A) == 3 == min(sum(x >= 10 for x in b) for b in B)
assert min(sum(x <= 20 for x in a) for a in A) == 3 == min(sum(x <= 20 for x in b) for b in B)
said("sol1-low:4", "at most 2 numbers"); said("sol1-mix:1", "at most 4 numbers"); said("sol1-mix:6", "9")
said("sol2:2", "the top 6 are 10 or more"); said("sol2:3", "the bottom 6 are 20 or less")
# trap builds, as spoken
builds = {10: ([10]*5, [0, 0, 20, 20, 20]), 15: ([10]*5, [20]*5), 18: ([10, 10, 10, 18, 18], [18, 18, 20, 20, 20]), 20: ([10, 10, 10, 20, 20], [20]*5)}
for m, (a, b) in builds.items(): assert med(a) == 10 and med(b) == 20 and med(a + b) == m
spots = lambda m: [i for i, x in enumerate(sorted(sum(builds[m], [])), 1) if x == m]
assert spots(10) == [3, 4, 5, 6, 7]; said("traps:3", "spots 3 to 7 are all 10")
assert spots(18) == [4, 5, 6, 7]; said("traps:7", "spots 4 to 7 are all 18")
assert {5, 6} <= set(spots(20)); assert sorted(sum(builds[15], []))[4:6] == [10, 20]
said("traps:2", "B is " + lst(builds[10][1])); said("traps:6", lst(builds[18][0]), lst(builds[18][1])); said("traps:8", lst(builds[20][0]))
# variant: seven + seven, medians 12 and 30
vc = [12, 21, 25, 31]; said("variant:2", "12, 21, 25, or 31")
V2 = [0, 12, 20, 25, 30, 31, 40]
seen2 = {med(a + b) for a in lists(7, 12, V2) for b in lists(7, 30, V2)}
assert [c for c in vc if c not in seen2] == [31] and max(seen2) == 30 and min(seen2) == 12
assert max(sum(x > 30 for x in b) for m in (12, 30) for b in lists(7, m, V2)) == 3
said("variant-answer:5", "31")
# recap rule: too few numbers AT OR BELOW the target -> it can't be the median ("below" alone would wrongly rule out 10)
most = lambda t: max(sum(x <= t for x in a) for a in A) + max(sum(x <= t for x in b) for b in B)
assert [c for c in choices if most(c) < 5] == [9]; said("recap:1", "at or below")
assert max(sum(x < 10 for x in a) for a in A) + max(sum(x < 10 for x in b) for b in B) == 4 and 10 in seen
print("OK")
