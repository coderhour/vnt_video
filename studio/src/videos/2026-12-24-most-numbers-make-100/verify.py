"""Verify c1-896: 100 as a sum of as many consecutive positive integers as possible."""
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

def runs(n): return {k: a for k in range(1, n + 1) for a in range(1, n + 1) if run(a, k) == n}
A = runs(100)
assert A == {1: 100, 5: 18, 8: 9} and max(A) == 8 == [5, 7, 8, 9, 10][2]
odd = [d for d in range(1, 101, 2) if 100 % d == 0]
assert odd == [1, 5, 25]; said("middle", "one, five or twenty-five"); said("pairs", "twenty-five, five and one")
assert 3 + 4 + 5 == 3 * 4 and 100 / 5 == 20 and (20 - 2, 20 + 2) == (18, 22) and run(18, 5) == 100
assert 100 / 25 == 4 and (25 - 1) / 2 == 12 and 4 - 12 < 1
assert all((a + a + k - 1) % 2 == 1 for a in range(1, 30) for k in range(2, 30, 2))   # pair sums are odd
assert all(len({a + i + a + k - 1 - i for i in range(k // 2)}) == 1 for a in range(1, 30) for k in range(2, 30, 2))   # all pairs match
assert 100 / 5 == 20 and 2 * 20 == 40 > 5 and 100 / 25 == 4 and 2 * 4 == 8
assert 12 + 13 == 25 and (12 - 3, 13 + 3) == (9, 16) and run(9, 8) == 100
unsaid_before("pairs", 7, "eight numbers")
# staircase
hold = {k: run(1, k) for k in range(1, 15)}
assert hold[13] == 91 and hold[14] == 105 > 100
left = {k: 100 - hold[k] for k in hold}
assert left[13] == 9 < 13
for k in (12, 11, 10, 9):
    assert left[k] % k; said("stairs", W(k) + (" steps" if k == 12 else "") + " leave " + W(left[k]))
assert hold[8] == 36 and left[8] == 64 == 8 * 8
# the "steps | hold | leaves" table on screen (ROWS in Composition.tsx)
rows = re.findall(r"^  \[(\d+), (\d+), (\d+), \d, '", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read(), re.M)
assert [tuple(map(int, r)) for r in rows] == [(k, hold[k], left[k]) for k in range(13, 7, -1)]
# traps
assert min(k for k in A if k > 1) == 5 and 100 % 7 and 100 % 9 and 100 / 5 == 20 and 20 % 2 == 0
# variant
V = runs(63)
assert max(V) == 9 and V[9] == 3 and run(3, 9) == 63 and 3 + 8 == 11 and run(1, 11) == 66 > 63
assert 63 % 5 and 10 not in V and 63 / 9 == 7 and (7 - 4, 7 + 4) == (3, 11)
unsaid_before("variant-answer", 4, "nine numbers")
print("ok: 8 (C), variant 9")
