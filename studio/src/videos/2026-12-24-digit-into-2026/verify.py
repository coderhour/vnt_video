"""Insert one digit into 2026: how many five-digit multiples of 11?"""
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

def ins(s, k, d): return s[:k] + str(d) + s[k:]
def solve(s):
    n = len(s) + 1; return [[int(ins(s, k, d)) for d in range(10) if len(str(int(ins(s, k, d)))) == n and int(ins(s, k, d)) % 11 == 0] for k in range(n)]
choices = [2, 3, 4, 5, 8]; said("question:5", "2, 3, 4, 5, or 8")
P = solve("2026"); assert P == [[92026], [26026], [20526], [], [20262]]
N = sum(P, []); assert len(set(N)) == 4 and choices.index(4) == 2; said("sol1-end:4", 4)
lead = lambda x: sum(map(int, str(x)[::2])) - sum(map(int, str(x)[1::2]))
rng = lambda s, k: [lead(ins(s, k, d)) for d in range(1 if k == 0 else 0, 10)]
r = [rng("2026", k) for k in range(5)]
assert (min(r[0]), max(r[0])) == (3, 11); said("sol1-front:2", "from 3 to 11"); said("sol1-front:3", P[0][0])
assert [x for x in r[1] if x % 11 == 0] == [0] and max(map(abs, r[1])) < 11; said("sol1-middle:2", P[1][0])
assert (min(r[2]), max(r[2])) == (6, 15); said("sol1-middle:4", "6 up to 15", P[2][0])
assert (min(r[3]), max(r[3])) == (1, 10); said("sol1-middle:6", "one up to 10")
assert [x for x in r[4] if x % 11 == 0] == [0] and max(map(abs, r[4])) < 11; said("sol1-end:2", P[4][0])
# solution 2
assert 20026 % 11 == 6 and 100 % 11 == 1 and [(20026 + 100 * d) % 11 for d in range(6)] == [6, 7, 8, 9, 10, 0]
said("sol2:2", 20026, "leaves 6"); assert len(N) - 1 == 3 and P[3] == []; said("sol2:5", "3 more digits")
# traps
assert len(N) - len(P[0]) == 3 == choices[1]
assert sum(lead(x) == 0 for x in N) == 2 == choices[0] and [x for x in N if lead(x) == 11] == [92026, 20526]; said("traps:3", "new 9", "new 5")
assert all(max(q) - min(q) <= 9 for q in r) and all(len(p) <= 1 for p in P)
# variant
Q = solve("486"); assert Q == [[2486], [4686], [], [4862]]
for key, x in (("variant-answer:1", 2486), ("variant-answer:2", 4686), ("variant-answer:5", 4862)): said(key, x)
team = lambda x: (sum(map(int, str(x)[::2])), sum(map(int, str(x)[1::2])))
assert team(2486) == (10, 10) and team(4686) == (12, 12); said("variant-answer:1", "10 and 10"); said("variant-answer:2", "12 and 12")
q = rng("486", 2); assert (min(q), max(q)) == (-10, -1) and 8 + 6 == 14; said("variant-answer:3", 14); said("variant-answer:6", 3)
assert len(sum(Q, [])) == 3
# the rule both ways, and one step in any place moves the leftover by exactly one
assert all((lead(x) % 11 == 0) == (x % 11 == 0) for x in range(1000, 100000))
assert [(10 ** (4 - k)) % 11 for k in range(5)] == [1, 10, 1, 10, 1]; said("sol2:5", "up or down by one", "4 in all")
assert all(len(x) <= 1 for x in Q)
print("OK")
