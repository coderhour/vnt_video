"""Ten whole numbers in a row, all > 3: most primes?"""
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

prime = lambda n: n > 1 and all(n % d for d in range(2, int(n**.5) + 1))
choices = [3, 4, 5, 6, 7]; said("question:4", "3, 4, 5, 6, or 7")
runs = lambda L: [range(a, a + L) for a in range(4, 5000)]   # everything the proof uses repeats every 6 numbers, so 5000 is plenty
cnt = lambda r: sum(map(prime, r))
assert max(map(cnt, runs(10))) == 4 and choices.index(4) == 1; said("sol1-run:5", 4)
for r in runs(10):
    o = [x for x in r if x % 2]; assert len(o) == 5 and any(x % 3 == 0 for x in o)
    assert all(any(x % 3 == 0 for x in o[i:i+3]) for i in range(3)); assert sum(x % 3 == 0 for x in r) in (3, 4)
run = range(11, 21); o = [x for x in run if x % 2]; p = [x for x in run if prime(x)]
said("sol1-run:1", "11 to 20"); said("sol1-run:2", lst(o, "and")); said("sol1-run:3", lst(p, "and")); assert len(p) == 4 and set(o) - set(p) == {15}
said("sol1-three:2", lst([x for x in range(1, 22, 2) if x % 3 == 0]))
# solution 2: spots beside multiples of 6
sp = [n for n in range(4, 5000) if n % 2 and n % 3]; assert all(n % 6 in (1, 5) for n in sp) and all(n in sp for n in range(4, 3000) if prime(n))
assert sp[:6] == [5, 7, 11, 13, 17, 19]; said("sol2:3", "5 and 7", "11 and 13", "17 and 19")
assert {(b - a) for a, b in zip(sp, sp[1:])} == {2, 4} and {sp[i+4] - sp[i] for i in range(1000)} == {12} and min(sp[i+3] - sp[i] for i in range(1000)) == 8
said("sol2:5", "make 12"); said("sol2:6", "only 9 steps"); said("sol2:7", "makes 8")
# traps
assert max(10 - sum(x % 3 == 0 for x in r) for r in runs(10)) == 7       # only threes crossed out
assert len(o) == 5 and 5 - 1 - 1 == 3 and 15 % 3 == 0 == 15 % 5
# variant: fourteen in a row
assert max(map(cnt, runs(14))) == 5
for r in runs(14):
    q = [x for x in r if x % 2]; assert len(q) == 7 and any(x % 3 == 0 for x in q[:3]) and any(x % 3 == 0 for x in q[3:6])
w = range(4, 18); assert len(w) == 14 and [x for x in w if x % 2 and not prime(x)] == [9, 15]
said("variant-answer:4", "4 to 17", "9 and 15"); said("variant-answer:5", 5); said("variant-answer:6", lst([x for x in w if prime(x)], "and"))
assert [n for n in range(7, 12) if n % 2 and n % 3] == [7, 11]
print("OK")
