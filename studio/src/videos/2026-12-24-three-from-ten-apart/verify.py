"""Verify 2026-12-24-three-from-ten-apart (amc_practice_amc8_mixed_template:c1-485): 3 of 1..10, no two consecutive."""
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

CHOICES, CORRECT = [48, 56, 64, 84, 120], 1


def apart(n, k):
    return [t for t in combinations(range(1, n + 1), k) if all(b - a >= 2 for a, b in zip(t, t[1:]))]


good = apart(10, 3)
ANS = len(good)
assert ANS == CHOICES[CORRECT] == 56
assert not any({4, 5} <= set(t) for t in good)
say("intro", 0, 4, 5)
assert (1, 5, 9) in good and (1, 4, 7) in good and (1, 2, 6) not in good
say("question", 1, 3, 1, 10)

# Solution 1: by the middle number
rows = {}
for m in range(1, 11):
    small = sorted({t[0] for t in good if t[1] == m})
    big = sorted({t[2] for t in good if t[1] == m})
    if small:
        rows[m] = (small, big)
        assert len([t for t in good if t[1] == m]) == len(small) * len(big)
small, big = rows[5]
assert small == [1, 2, 3] and big == [7, 8, 9, 10]
say("middle", 1, 5, 4, max(small))
say("middle", 2, "one, two or three", len(small))
say("middle", 3, 6, big[0], big[-1], len(big))
say("middle", 4, len(small), len(big), len(small) * len(big), 5)
lo, hi = min(rows), max(rows)
assert rows[lo][0] == [1] and rows[hi][1] == [10]
say("table", 0, lo, 1, hi, 10)
say("table", 1, lo, len(rows[lo][0]), len(rows[lo][1]), rows[lo][1][0], rows[lo][1][-1], 1, 6)
pairs = [(len(s), len(b)) for s, b in rows.values()]
assert all(q[0] - p[0] == 1 and p[1] - q[1] == 1 for p, q in zip(pairs, pairs[1:]))
say("table", 3, *[f"{w(a)} times {w(b)}" for a, b in (pairs[0], pairs[1], pairs[-1])])
prods = [a * b for a, b in pairs]
assert sum(prods[:3]) == sum(prods[3:]) == 28 and 2 * 28 == ANS
say("table", 4, prods[:3], prods[3:], sum(prods[:3]))
say("table", 5, ANS, "Choice " + "ABCDE"[CORRECT])

# Solution 2: squeeze is a bijection onto 3 plain picks from 1..8
sq = {(a, b - 1, c - 2) for a, b, c in good}
assert sq == set(combinations(range(1, 9), 3)) and len(sq) == ANS
assert (1, 3, 6) in good
say("squeeze", 2, (1, 3, 6), (1, 3 - 1, 6 - 2))
assert all((b - 1 - a, c - 2 - (b - 1)) == (b - a - 1, c - b - 1) and b - a - 1 >= 1 and c - b - 1 >= 1 for a, b, c in good)
assert max(c for _, _, c in good) == 10
say("squeeze", 4, 10, 10 - 2)
assert (2, 3 + 1, 8 + 2) in good
say("back", 0, (2, 3, 8), (2, 3 + 1, 8 + 2))
orders = len(list(permutations(range(3))))
say("back", 2, 8, 8, 7, 6)
say("back", 3, 8, 7, 6, 8 * 7 * 6)
say("back", 4, orders)
assert 8 * 7 * 6 // orders == ANS
say("back", 5, 336, orders, ANS)

# Traps, as spoken
allt = list(combinations(range(1, 11), 3))
assert 10 * 9 * 8 // orders == len(allt) == CHOICES[4]
say("traps", 0, "Choice E", len(allt), 10, 9, 8, orders)
bad = len(allt) - ANS
assert bad == CHOICES[2] == 64
say("traps", 1, "Choice C", bad, len(allt), bad, ANS)
nb = [(i, i + 1) for i in range(1, 10)]
each = [{x for x in range(1, 11) if x not in p} for p in nb]
assert all(len(e) == 8 for e in each)
joined = sum(map(len, each))
assert len(allt) - joined == CHOICES[0] == 48
say("traps", 2, "Choice A", 48)
say("traps", 3, len(nb), 1, 2, 8, joined)
say("traps", 4, len(allt), joined, 48, (1, 2, 3))
times = {t: sum(set(p) <= set(t) for p in nb) for t in allt}
runs = [t for t in allt if times[t] == 2]
assert max(times.values()) == 2 and all(c - a == 2 for a, b, c in runs) and 48 + len(runs) == ANS
say("traps", 5, len(runs), len(runs))
assert comb(9, 3) == len(list(combinations(range(1, 10), 3))) == CHOICES[3] == 84
say("traps", 6, "Choice D", 84, 1, 1, 9)
say("traps", 7, 3, 2, 1, 2)

# Variant: 5 of 1..11
v = apart(11, 5)
V = len(v)
assert {tuple(x - i for i, x in enumerate(t)) for t in v} == set(combinations(range(1, 8), 5))
assert 7 * 6 // 2 == V == 21
say("variant", 0, 5, 1, 11)
say("variant-answer", 1, 11, 4, 7, 5, 1, 7)
say("variant-answer", 3, 7, 6, 42, 2)
say("variant-answer", 4, V)

# Recap rule: k picks, no neighbors, from 1..n <-> plain picks from 1..n-(k-1)
for n in range(1, 13):
    for k in range(1, 6):
        assert len(apart(n, k)) == comb(max(n - k + 1, 0), k)

hidden("fifty-six", SC["table"][5], "middle")
hidden("twenty-one", SC["variant-answer"][4], "variant")
print("answer", ANS, "choice", "ABCDE"[CORRECT], "| variant", V)
