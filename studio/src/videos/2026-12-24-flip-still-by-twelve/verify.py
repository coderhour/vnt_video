"""Verify 2026-12-24-flip-still-by-twelve (amc_practice_amc8_number_theory_template:c1-101): 3-digit n, last digit not 0, n and its reverse divisible by 12."""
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

CHOICES, CORRECT = [8, 12, 14, 16, 20], 2
rev = lambda n: int(str(n)[::-1])
dsum = lambda n: sum(map(int, str(n)))


def both(m):
    return [n for n in range(100, 1000) if n % 10 and n % m == 0 and rev(n) % m == 0]


sols = both(12)
ANS = len(sols)
assert ANS == CHOICES[CORRECT] == 14
D = {n: tuple(map(int, str(n))) for n in range(100, 1000)}
mids = lambda a, c, par, L=sols: sorted(D[n][1] for n in L if D[n][0] == a and D[n][2] == c and D[n][1] % 2 == par)

# hook, asked
assert rev(84) == 48 and 84 % 12 == 48 % 12 == 0
say("intro", 0, 84, 48, 12)
say("question", 3, *CHOICES)
assert 132 == 11 * 12 and rev(132) == 231 and 231 % 2 == 1
say("asked", 1, 132, 11, 12, 231)

# Solution 1: tests
for n in range(100, 1000):
    assert (n % 12 == 0) == (n % 4 == 0 and dsum(n) % 3 == 0) and (n % 4 == 0) == (n % 100 % 4 == 0)
    if n % 10: assert dsum(n) == dsum(rev(n))
assert 100 == 4 * 25
ends = lambda b: [u for u in range(1, 10) if (10 * b + u) % 4 == 0]
even_tens, odd_tens = [10 * b for b in range(0, 10, 2)], [10 * b for b in range(1, 10, 2)]
assert all(t % 4 == 0 for t in even_tens) and all(t % 4 == 2 for t in odd_tens)
say("sol1-ends", 0, *even_tens); say("sol1-ends", 2, *odd_tens, 2)
assert all(ends(b) == [4, 8] for b in range(0, 10, 2)) and all(ends(b) == [2, 6] for b in range(1, 10, 2))
say("sol1-ends", 1, 4, "four or eight"); say("sol1-ends", 3, "two or six")
four = [n for n in range(100, 1000) if n % 10 and n % 4 == 0 == rev(n) % 4]
assert len(four) == 40 and [n for n in four if dsum(n) % 3 == 0] == sols

assert mids(4, 4, 0) == [4]
say("sol1-even", 1, 4, 4, 8, 4, 444)
assert mids(4, 8, 0) == mids(8, 4, 0) == [0, 6]
say("sol1-even", 2, 4, 8, 12, "zero or six", 8, 4, 2 * len(mids(4, 8, 0)))
assert mids(8, 8, 0) == [2, 8]
ev = [n for n in sols if D[n][1] % 2 == 0]
say("sol1-even", 3, 8, 8, 16, "two or eight", 1, 4, 2, len(ev))
assert mids(2, 2, 1) == [5]
say("sol1-odd", 0, 2, 2, 4, 5, 252)
assert mids(2, 6, 1) == mids(6, 2, 1) == [1, 7]
say("sol1-odd", 1, 2, 6, 8, "one or seven", 6, 2, 4)
assert mids(6, 6, 1) == [3, 9]
od = [n for n in sols if D[n][1] % 2]
say("sol1-odd", 2, 6, 6, 12, "three or nine", len(od))
assert len(ev) == len(od) == 7
say("sol1-odd", 3, len(ev), len(od))
say("sol1-odd", 4, ANS, "Choice " + "ABCDE"[CORRECT])

# Solution 2: by the middle digit
need = {b: {D[n][0] + D[n][2] for n in sols if D[n][1] == b} for b in range(10)}
cnt = {b: sum(D[n][1] == b for n in sols) for b in range(10)}
assert need == {0: {12}, 6: {12}, 4: {8}, 2: {16}, 8: {16}, 1: {8}, 7: {8}, 3: {12}, 5: {4}, 9: {12}}
assert [cnt[b] for b in range(10)] == [2, 2, 1, 1, 1, 1, 2, 2, 1, 1]
es = lambda P: sorted({a + c for a in P for c in P})
say("sol2", 0, *es((4, 8))); say("sol2", 4, *es((2, 6)), 8)
for par, P in ((0, (4, 8)), (1, (2, 6))):  # among the possible end sums, exactly one fits each middle digit
    for b in range(par, 10, 2): assert {x for x in es(P) if (x + b) % 3 == 0} == need[b]
say("sol2", 2, 3, 0, 6, 12, 2); say("sol2", 3, 4, 8, 2, 8, 16, 1, sum(cnt[b] for b in range(0, 10, 2)))
say("sol2", 5, 1, 7, 8, 2, 3, 5, 9, 1, sum(cnt[b] for b in range(1, 10, 2)))

# Traps, as spoken
mirror = [n for n in sols if n == rev(n)]
assert 252 in mirror and ANS - len(mirror) == CHOICES[0]
say("traps", 0, "Choice A", 8, 252); say("traps", 1, len(mirror))
assert ANS + len(mirror) == CHOICES[4]
say("traps", 2, "Choice E", 20, 6, 14, 6)
assert len([n for n in sols if D[n][1] != 0]) == CHOICES[1]
say("traps", 3, "Choice B", 12)
assert 408 == 34 * 12 and rev(408) == 804 == 67 * 12 and {408, 804} <= set(sols)
say("traps", 4, 408, 34, 804, 67)
per = {}
for n in sols: per.setdefault((D[n][0], D[n][2]), []).append(D[n][1])
assert len(per) == 8 and 8 * 2 == CHOICES[3] and sorted(p for p, m in per.items() if len(m) == 1) == [(2, 2), (4, 4)]
assert max(map(len, per.values())) == 2 and 16 - 2 == ANS
say("traps", 5, "Choice D", 16, 8, 2); say("traps", 6, 4, 4, 2, 2, 1, 2)

# Variant: 36
v = both(36)
V = len(v)
assert v == [216, 252, 468, 612, 828, 864] and V == 6
for n in range(100, 1000): assert (n % 36 == 0) == (n % 4 == 0 and dsum(n) % 9 == 0)
assert mids(4, 8, 0, v) == mids(8, 4, 0, v) == [6] and mids(8, 8, 0, v) == [2]
assert mids(2, 6, 1, v) == mids(6, 2, 1, v) == [1] and mids(2, 2, 1, v) == [5]
fix = lambda s: [b for b in range(10) if (s + b) % 9 == 0]
assert fix(4 + 4) == [1] and fix(6 + 6) == [6]
assert all(len(fix(s)) == 1 for s in (4, 8, 12, 16))
say("variant-answer", 1, 4, 8, 6, 8, 8, 2, 3); say("variant-answer", 2, 2, 6, 1, 2, 2, 5, 3)
say("variant-answer", 3, 4, 4, 1, 6, 6, 6)
say("variant-answer", 4, V)

hidden("fourteen", SC["sol1-odd"][4], "sol1-test")
hidden("six numbers", SC["variant-answer"][4], "variant")
print("answer", ANS, sols, "| variant", V, v)
