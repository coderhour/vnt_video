"""9 people, each shakes hands with exactly k others: which k can happen?"""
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

choices = [1, 3, 4, 5, 7]; said("question:4", "1, 3, 4, 5, or 7")
def regular(n, k):
    """exhaustive search for a k-regular graph on n people (None if impossible)"""
    need = [k] * n; E = []
    def go(v):
        if v == n: return True
        r = need[v]; free = [u for u in range(v + 1, n) if need[u] > 0]
        if r > len(free): return False
        for c in combinations(free, r):
            for u in c: need[u] -= 1; E.append((v, u))
            need[v] = 0
            if go(v + 1): return True
            need[v] = r
            for u in c: need[u] += 1; E.pop()
        return False
    return list(E) if go(0) else None
# search small degrees; a k-regular graph exists exactly when its "skips" graph (8-k) does
possible = [k for k in choices if regular(9, min(k, 8 - k)) is not None]
assert possible == [4] and choices.index(4) == 2; said("sol1-parity:5", "4")
circle = {frozenset((i, (i + d) % 9)) for i in range(9) for d in (1, 2)}
assert all(sum(i in e for e in circle) == 4 for i in range(9)) and len(circle) == 18
said("sol1-build:3", f"9 times 4 is {9*4}", f"{len(circle)} handshakes")
odd = [k for k in choices if 9 * k % 2]; assert odd == [1, 3, 5, 7]; said("sol1-parity:3", lst(odd, "and"))
said("sol2:3", f"half of {9*1}", f"half of {9*3}"); said("sol2:4", f"half of {9*5}", f"half of {9*7}"); said("sol2:6", "half of 36 is 18")
said("traps:2", 9 * 3); assert 8 - 7 == 1 and 8 - 5 == 3; said("traps:4", "just one of the 8 others"); said("traps:6", "skips 3", f"9 times 3 is {9*3} skips")
# variant: k = 5, how many people
vp = [7, 9, 12, 15]; said("variant:2", "7, 9, 12, or 15")
assert [n for n in vp if n * 5 % 2 == 0] == [12]
g = {frozenset((i, (i + d) % 12)) for i in range(12) for d in (1, 2, 6)}
assert all(sum(i in e for e in g) == 5 for i in range(12)); said("variant-answer:4", 12)
assert regular(4, 3) is not None and regular(9, 1) is None; said("traps:2", "party of 4")
print("OK")
