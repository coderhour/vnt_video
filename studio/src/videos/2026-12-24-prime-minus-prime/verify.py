"""Verify c1-964: primes < 100 that are a difference of two primes."""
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

P = [p for p in range(2, 1000) if isprime(p)]; S = set(P)
P100 = [p for p in P if p < 100]
hits = [p for p in P100 if any(q + p in S for q in P if q < 800)]   # q + p - q = p
assert hits == [2, 3, 5, 11, 17, 29, 41, 59, 71] and len(hits) == 9 == [7, 8, 9, 10, 25][2]
assert 13 - 7 == 6 and not isprime(6)
# solution 1
assert 5 - 3 == 2 and all((b - a) % 2 == 0 for a in P100[1:] for b in P100[1:])
odd = [p for p in P100 if p > 2 and isprime(p + 2)]
assert [2] + odd == hits and len(odd) == 8
for p in odd: said("sol1-list", W(p) + " gives " + W(p + 2))
assert 13 + 2 == 15 and 19 + 2 == 21 and not isprime(15) and not isprime(21) and isprime(89) and 89 + 2 == 91 == 7 * 13
unsaid_before("sol1-list", 7, "nine primes")
assert "count is…" in SC["sol1-list"][6] and "nine" not in re.findall(r"[\w-]+", " ".join(SC["sol1-list"][5:7]).lower())
# solution 2
mid = [m for m in range(6, 102, 6) if isprime(m - 1) and isprime(m + 1)]
assert mid == [p + 1 for p in odd if p > 3] and len(mid) == 7; said("sol2", L(mid))
# traps
assert len(hits) - 1 == 8 and len(hits) - 2 == 7 and len(hits + [89]) == 10 and len(P100) == 25
assert [p for p in hits if any(isprime(a) and isprime(a + p) for a in range(3, 800, 2))] == [2]   # only 2 comes from two odd primes
assert [p for p in P100 if p > 2 and p + 2 in (91,)] == [89]
# variant: prime < 50 = prime - prime squared
v = [p for p in P if p < 50 and any(p + q * q in S or isprime(p + q * q) for q in P[:40])]
vo = [p for p in v if p > 2]
assert v == [2] + vo and len(v) == 7 and vo == [p for p in P if 2 < p < 50 and isprime(p + 4)] and len(vo) == 6
said("variant-answer", L(vo)); assert 11 - 9 == 2
miss = [p + 4 for p in P if 2 < p < 50 and p not in vo]
assert all(m % 3 == 0 or m % 5 == 0 for m in miss) and {9, 15, 35} <= set(miss)
unsaid_before("variant-answer", 7, "seven primes")
print("ok: 9 (C), variant 7")
