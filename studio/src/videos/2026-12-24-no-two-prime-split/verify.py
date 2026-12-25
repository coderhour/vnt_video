"""Verify c1-966: numbers 1..30 that are not a sum of two primes."""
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

P = [p for p in range(2, 60) if isprime(p)]
S = {a + b for a, b in combinations_with_replacement(P, 2)}
bad = [n for n in range(1, 31) if n not in S]
assert bad == [1, 2, 3, 11, 17, 23, 27, 29] and len(bad) == 8 == [5, 6, 7, 8, 9][3]
assert 3 + 7 == 10 and 5 + 5 == 10 and min(S) == 4
said("sol1-even", "one, two and three can't be made")
# evens, exactly as spoken
made = {4: (2, 2), 6: (3, 3), 12: (5, 7), 18: (5, 13), 24: (5, 19), 28: (5, 23), 30: (7, 23)}
threes = [p for p in P if 3 + p in (8, 10, 14, 16, 20, 22, 26)]
assert len(threes) == 7
said("sol1-even", "Add three to " + L(threes)); said("sol1-even", "That makes " + L([p + 3 for p in threes]))
made.update({3 + p: (3, p) for p in threes})
assert sorted(made) == list(range(4, 31, 2)) and all(a in P and b in P and a + b == n for n, (a, b) in made.items())
for n in (12, 18, 24, 28, 30): said("sol1-even", W(made[n][0]) + " plus " + W(made[n][1]) + " is " + W(n))
# odds
odd = range(5, 31, 2); ok = [n for n in odd if isprime(n - 2)]; no = [n for n in odd if n not in ok]
assert [n for n in odd if n in S] == ok; said("sol1-odd", L(ok) + " all pass")
assert no == bad[3:] and len(no) == 5 and 5 + 3 == 8
for n in no: said("sol1-odd", W(n) + " leaves " + W(n - 2))
unsaid_before("sol1-odd", 7, "eight numbers")
# solution 2
q = [p for p in P if p > 2 and p + 2 <= 30]
said("sol2", L(q, ", ")); assert len(q) == 8 and 29 + 2 == 31 and P[P.index(q[-1]) + 1] == 29
assert len(range(4, 31, 2)) == 14 and 14 + 8 == 22 and 30 - 22 == 8
# traps
assert len(set(bad) - {1, 2, 3}) == 5 and len(set(bad) - {1, 2}) == 6 and len(set(bad) - {1}) == 7
assert len(bad + [25]) == 9 and 25 == 2 + 23 and isprime(23)
# variant
v = [n for n in range(31, 51) if n not in S]
assert v == [35, 37, 41, 47] and len(v) == 4
for n in v: assert not isprime(n - 2); said("variant-answer", W(n) + " leaves " + W(n - 2))
said("variant-answer", L([n for n in range(31, 51, 2) if n not in v]) + " leave a prime")
ev = {32: (3, 29), 34: (3, 31), 36: (5, 31), 38: (7, 31), 40: (3, 37), 42: (5, 37), 44: (3, 41), 46: (3, 43), 48: (5, 43), 50: (3, 47)}
assert sorted(ev) == list(range(32, 51, 2)) and all(a in P and b in P and a + b == n for n, (a, b) in ev.items())
unsaid_before("variant-answer", 5, "four numbers")
print("ok: 8 (D), variant 4")
