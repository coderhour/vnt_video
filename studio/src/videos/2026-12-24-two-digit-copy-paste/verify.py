"""Four-digit ABAB divisible by 12: how many?"""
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

choices = [4, 6, 8, 9, 12]; said("question:5", "4, 6, 8, 9, or 12")
hit = lambda m: [n // 100 for n in range(1000, 10000) if n // 100 == n % 100 and n % m == 0]
b = hit(12); assert len(b) == 8 and choices.index(8) == 2 and b == [x for x in range(10, 100) if x % 12 == 0]
said("sol1-count:1", lst(b[:4])); said("sol1-count:2", lst(b[4:])); said("sol1-count:5", 8); assert b[-1] + 12 >= 100
assert 3131 == 3100 + 31 == 31 * 101 and all(1000*x + 100*y + 10*x + y == (10*x + y) * 101 for x in range(10) for y in range(10))
said("question:3", 3131); said("sol1-split:2", "3131 is 3100, plus 31"); assert 101 % 2 and 101 % 3
assert 99 // 12 == 8 and 99 % 12; said("sol2:6", "99 divided by 12 is 8")
for n in range(1000, 10000):
    if n // 100 == n % 100:
        k = n % 100; s = k // 10 + k % 10
        assert (n % 4 == 0) == (k % 4 == 0) and (n % 3 == 0) == (2 * s % 3 == 0) == (s % 3 == 0)
# traps
assert len([k for k in range(100) if 101 * k % 12 == 0]) == 9          # 00 allowed
assert len([k for k in b if k % 24 == 0]) == 4                          # divisor doubled
assert len([k for k in b if k <= 72]) == 6 and [k for k in b if k > 72] == [84, 96]; said("traps:5", "84 and 96")
assert 12 * 12 == 144; said("traps:6", 144)
# variant
v = hit(15); assert len(v) == 6 and v[-1] + 15 >= 100 and 101 % 5; said("variant-answer:4", lst(v)); said("variant-answer:5", 6)
from math import gcd
assert gcd(3, 4) == 1 == gcd(101, 12) and 3 * 4 == 12; assert [k for k in b if k % 24 == 0] == [24, 48, 72, 96]
print("OK")
