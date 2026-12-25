"""Verify c1-048: whole numbers < 1000 that are a sum of four consecutive positive integers."""
import json, os, re
from itertools import combinations_with_replacement
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    """Number -> spoken words."""
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return W(n // 100) + " hundred" + (" " + W(n % 100) if n % 100 else "")
    return W(n // 1000) + " thousand" + (" " + W(n % 1000) if n % 1000 else "")
def L(ns, last=" and "):
    ns = [W(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def said(scene, words):
    """The derived words really are in that scene's narration."""
    assert words.lower() in " ".join(SC[scene]).lower(), (scene, words)
def unsaid_before(scene, idx, words):
    """The reveal words appear in no earlier line, apart from the choices in `question`."""
    for s in N["scenes"]:
        for i, l in enumerate(s["lines"]):
            if (s["id"], i) == (scene, idx): return
            assert s["id"] == "question" or not re.search(r"(?<![\w-])" + words + r"(?![\w-])", l.lower()), (s["id"], i, l)
def isprime(n): return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
def run(a, k): return sum(range(a, a + k))

def totals(k, lim): return [run(a, k) for a in range(1, lim) if run(a, k) < lim]
A = totals(4, 1000)
assert len(set(A)) == len(A) == 248 == [247, 248, 249, 250, 332][1]
# solution 1
assert A[:3] == [10, 14, 18]; said("sol1-slide", "Ten, fourteen, eighteen")
assert all(b - a == 4 for a, b in zip(A, A[1:]))
assert 1000 / 4 == 250 and run(249, 4) == 1002 and 249 + 3 == 252 and run(248, 4) == 998 == A[-1]
said("sol1-top", L(range(248, 252), ", ")); said("sol1-top", W(1002)); said("sol1-top", W(998))
unsaid_before("sol1-top", 5, W(248))
# solution 2
assert all(t % 4 == 2 for t in A) and max(t for t in range(1000) if t % 4 == 2) == 998
assert 998 - 10 == 988 and 988 / 4 == 247; said("sol2", W(988) + " over four: " + W(247))
# traps
assert len([a for a in range(0, 1000) if run(a, 4) < 1000]) == 249 and list(range(0, 4)) == [0, 1, 2, 3]   # C: start at zero
assert len(range(1, 248)) == 247 and run(248, 4) < 1000        # A: stops one start short
assert run(250, 4) > 1000                                    # D
assert len(totals(3, 1000)) == 332                           # E: runs of three
# variant
V = totals(6, 500)
assert V[0] == 21 and V[-1] == 495 and all(t % 6 == 3 for t in V) and max(t for t in range(500) if t % 6 == 3) == 495
assert 495 - 21 == 474 and 474 / 6 == 79 and len(V) == 80
for n in (21, 495, 474, 79): said("variant-answer", W(n))
unsaid_before("variant-answer", 6, W(80))
print("ok: 248 (B), variant 80")
