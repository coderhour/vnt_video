"""Verify 2026-12-24-digits-multiply-to-36 (amc_practice_amc8_number_theory_template:c1-696): four-digit numbers with digit product 36."""
import json, os
from itertools import combinations, permutations, product
from math import comb

NAR = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: s["lines"] for s in NAR["scenes"]}
ALL = [l for s in NAR["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Spoken form of 0..9999."""
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def say(scene, i, *vals):
    """The derived values (numbers, or lists read out with commas) are really spoken, in this order, in that line."""
    t, pos = SC[scene][i].lower(), 0
    for v in vals:
        s = v.lower() if isinstance(v, str) else w(v) if isinstance(v, int) else ", ".join(map(w, v))
        k = t.find(s, pos)
        assert k >= 0, (scene, i, s, SC[scene][i])
        pos = k + len(s)


def hidden(word, until, start="sol", skip=()):
    """`word` is not spoken from scene `start` up to the reveal line `until`."""
    for l in ALL[ALL.index(SC[start][0]):ALL.index(until)]:
        assert word not in l.lower() or l in skip, l

from collections import Counter
from math import prod, factorial

CHOICES, CORRECT = [60, 66, 72, 78, 84], 2


def hits(p): return [n for n in range(1000, 10000) if prod(map(int, str(n))) == p]


def sets(p): return Counter(tuple(sorted(map(int, str(n)))) for n in hits(p))


ANS = len(hits(36))
S = sets(36)
assert ANS == CHOICES[CORRECT] == 72 and sum(S.values()) == ANS
say("question", 2, *CHOICES)
assert 1236 in hits(36)
say("asked", 0, 1236, 1, 2, 3, 6, 36)
assert all("0" not in str(n) for n in hits(36))

# Solution 1: sets by biggest digit
by = {}
for s in sorted(S): by.setdefault(s[3], []).append(s[:3])
assert by == {9: [(1, 1, 4), (1, 2, 2)], 6: [(1, 1, 6), (1, 2, 3)], 4: [(1, 3, 3)], 3: [(2, 2, 3)]}
assert all(36 % d for d in (5, 7, 8)) and all(36 % d == 0 for d in by)
say("sol1-list", 2, 9, 36 // 9, *by[9]); say("sol1-list", 3, 8, 7, 6, 36 // 6); say("sol1-list", 4, *by[6])
say("sol1-list", 5, 5, 4, 36 // 4, 4, by[4][0]); say("sol1-list", 6, 3, 36 // 3, 3, by[3][0])
assert 2 ** 4 == 16 < 36
say("sol1-list", 7, 2, 16, len(S))
# orders
kind = lambda s: sorted(Counter(s).values())
for s, c in S.items():
    assert c == len(set(permutations(s))) == {(1, 1, 1, 1): 24, (1, 1, 2): 12, (2, 2): 6}[tuple(kind(s))]
alld = [s for s in S if kind(s) == [1, 1, 1, 1]]
one = sorted(s for s in S if kind(s) == [1, 1, 2])
two = sorted(s for s in S if kind(s) == [2, 2])
assert 4 * 3 * 2 * 1 == 24 and len(alld) == 1 and len(one) == 3 and len(two) == 2
say("sol1-orders", 1, 24, alld[0]); say("sol1-orders", 2, 24, 12); say("sol1-orders", 3, len(one), *one)
say("sol1-orders", 4, 2, 6, *two)
assert 24 + 3 * 12 + 2 * 6 == ANS
say("sol1-total", 0, 6, 24, "three twelves", "two sixes"); say("sol1-total", 2, ANS, "Choice " + "ABCDE"[CORRECT])

# Solution 2: share 2, 2, 3, 3 among four boxes
share = [e for e in product(range(3), repeat=4) if sum(e) == 2]
same = [e for e in share if 2 in e]
assert (len(same), len(share) - len(same), len(share)) == (4, 4 * 3 // 2, 10)
say("sol2", 2, 1, 4); say("sol2", 3, 4, 3, 6); say("sol2", 4, 10, 10, 10, 10, 100)
boxes = [tuple(2 ** a * 3 ** b for a, b in zip(x, y)) for x in share for y in share]
assert len(boxes) == len(set(boxes)) == 100 and all(prod(b) == 36 for b in boxes)
big = Counter(tuple(v for v in b if v > 9) for b in boxes)
assert all(len(k) <= 1 for k in big)
assert {k[0]: c for k, c in big.items() if k} == {12: 12, 18: 12, 36: 4} and 4 * 3 == 12
say("sol2", 5, 9, 12, 18, 36); say("sol2", 6, 12, 4, 3, 12); say("sol2", 7, 18, 12, 36, 4)
assert big[()] == ANS == 100 - 28
say("sol2", 8, 12, 12, 4, 28, 100, 28, ANS)

# Traps, as spoken
assert ANS - S[(1, 1, 4, 9)] == CHOICES[0]; say("traps", 0, "Choice A", 60, 12, (1, 1, 4, 9))
assert ANS - S[(2, 2, 3, 3)] == CHOICES[1]; say("traps", 1, "Choice B", 66, (2, 2, 3, 3))
assert min(S, key=max) == (2, 2, 3, 3)
assert ANS + S[(2, 2, 3, 3)] == CHOICES[3]; say("traps", 2, "Choice D", 78, (2, 2, 3, 3), 6)
assert ANS + S[(1, 1, 4, 9)] == CHOICES[4]; say("traps", 4, "Choice E", 84, (1, 1, 4, 9), 12)
assert sum(12 if s in two else c for s, c in S.items()) == 84; say("traps", 5, 84, 12, 6)

# Variant: product 100
T = sets(100)
V = len(hits(100))
assert dict(T) == {(1, 4, 5, 5): 12, (2, 2, 5, 5): 6} and V == 18 and 2 * 2 * 5 * 5 == 100
assert [d for d in range(1, 10) if d % 5 == 0] == [5]
say("variant", 0, 100); say("variant-answer", 0, 100, 2, 2, 5, 5)
say("variant-answer", 2, (1, 4, 5, 5), 12, (2, 2, 5, 5), 6); say("variant-answer", 3, 12, 6); say("variant-answer", 4, V)

hidden("seventy-two", SC["sol1-total"][2], "sol1-list")
hidden("eighteen", SC["variant-answer"][4], "variant")
print("answer", ANS, dict(S), "| variant", V, dict(T))
