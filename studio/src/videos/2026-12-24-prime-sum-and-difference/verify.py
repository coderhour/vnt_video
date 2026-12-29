"""Verify c1-969: primes that are both a sum and a difference of two primes."""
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

M = 20000
sv = bytearray([1]) * (M + 1); sv[0] = sv[1] = 0
for i in range(2, int(M ** 0.5) + 1):
    if sv[i]: sv[i * i::i] = bytes(len(sv[i * i::i]))
P = [i for i in range(M + 1) if sv[i]]
def tests(p, ok):
    """(is a sum, is a difference) of two numbers that ok() accepts, by brute force."""
    return any(ok(a) and ok(p - a) for a in range(1, p)), any(ok(q) and ok(q + p) for q in range(1, 1000))
hits = [p for p in P if p < 2000 and all(tests(p, lambda n: n > 0 and sv[n]))]
assert hits == [5] and len(hits) == 1 == [0, 1, 2, 3, 4][1]
# beyond that: odd p needs p - 2, p, p + 2 prime; one of them is a multiple of 3
assert [p for p in P if 2 < p < M - 2 and sv[p - 2] and sv[p + 2]] == [5]
assert all(sorted([(n % 3), (n + 2) % 3, (n + 4) % 3]) == [0, 1, 2] for n in range(3))
assert min(a + b for a in P[:9] for b in P[:9]) == 4
# examples spoken
assert isprime(5) and not isprime(9) and isprime(13) and isprime(11) and not isprime(15)
assert (7 % 3, 9 % 3, 11 % 3) == (1, 0, 2)
assert 3 - 2 == 1 and 3 - 4 < 0 and 2 + 3 == 5 == 7 - 2       # 3 in the middle: first is 1; 3 last: first is -1
unsaid_before("sol1-three", 9, "just one!")
# solution 2
assert all(p % 6 in (1, 5) for p in P if p > 3) and all(r % 2 == 0 or r % 3 == 0 for r in (0, 2, 3, 4))
assert all((p + 1) % 6 == 0 for p in P if 3 < p < M - 2 and sv[p + 2]) and not isprime(2 + 2)
# traps
assert tests(2, isprime) == (False, True) and 5 - 3 == 2                       # C
one = lambda n: n == 1 or isprime(n)
assert [p for p in P if p < 300 and all(tests(p, one))] == [2, 3, 5]           # D: one called a prime
noTwo = lambda n: n > 2 and isprime(n)
assert not [p for p in P if p < 300 and all(tests(p, noTwo))]                  # A
# variant
V = [(p, p + 10, p + 20) for p in P if p < M - 20 and sv[p + 10] and sv[p + 20]]
assert V == [(3, 13, 23)] and sum(V[0]) == 39 and 10 % 3 and 20 % 3 and 2 % 3 and 4 % 3 and 3 - 10 < 0
assert [n % 3 for n in V[0]] == [0, 1, 2] and [(n % 3, (n + 2) % 3, (n + 4) % 3) for n in (7, 5, 3)] == [(1, 0, 2), (2, 1, 0), (0, 2, 1)]  # badges
assert [[n for n in t if not isprime(n)] for t in ((5, 7, 9), (9, 11, 13), (11, 13, 15))] == [[9], [9], [15]]  # tries
said("variant-answer", L(V[0])); unsaid_before("variant-answer", 4, W(39))
print("ok: 1 (B), variant 39")
