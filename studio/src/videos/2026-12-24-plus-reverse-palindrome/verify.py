"""Verify 2026-12-24-plus-reverse-palindrome (amc_practice_amc8_number_theory_template:c1-784): two-digit n (0 ending allowed), n + reverse is a palindrome."""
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

CHOICES, CORRECT = [45, 46, 53, 54, 90], 2
rev = lambda n: int(str(n)[::-1])
pal = lambda n: str(n) == str(n)[::-1]
tot = lambda n: n // 10 + n % 10
N = range(10, 100)

good = [n for n in N if pal(n + rev(n))]
ANS = len(good)
assert ANS == CHOICES[CORRECT] == 53
assert rev(30) == 3 and pal(30 + 3) and 30 in good
say("intro", 0, 30, 3, 33); say("question", 3, *CHOICES); say("asked", 0, 30, "zero three", 3)
assert rev(19) == 91 and 19 + 91 == 110 and not pal(110)
say("asked", 1, 19, 91, 110, [0, 1, 1])

# Solution 1: columns
low = [n for n in N if tot(n) <= 9]
for n in low: assert n + rev(n) == 11 * tot(n) < 100 and pal(n + rev(n))
assert 24 + rev(24) == 24 + 42 == 66
say("sol1-nocarry", 0, 9); say("sol1-nocarry", 1, 24, 42, 66)
rows = {a: [n % 10 for n in low if n // 10 == a] for a in range(1, 10)}
assert all(r == list(range(10 - a)) for a, r in rows.items())
say("sol1-nocarry", 2, 1, 0, rows[1][-1], len(rows[1])); say("sol1-nocarry", 3, 2, 0, rows[2][-1], len(rows[2]))
assert [n for n in low if n // 10 == 9] == [90]
say("sol1-nocarry", 4, 9, 90)
assert sum(map(len, rows.values())) == len(low) == 45
say("sol1-nocarry", 5, 9, 8, 7, 1, len(low))
high = [n for n in N if tot(n) >= 10]
assert all(100 <= n + rev(n) < 200 and (n + rev(n)) % 10 == tot(n) % 10 for n in high) and 99 + 99 == 198
assert sorted({tot(n) for n in high}) == list(range(10, 19)) and [t for t in range(10, 19) if t % 10 == 1] == [11]
say("sol1-carry", 0, 10); say("sol1-carry", 1, 99, 99, 200, 1, 1); say("sol1-carry", 2, 10, 18, 11, 1)
elev = [n for n in N if tot(n) == 11]
assert elev == [29, 38, 47, 56, 65, 74, 83, 92] and all(n + rev(n) == 121 for n in elev)
assert [n for n in high if n in good] == elev and len(low) + len(elev) == ANS
say("sol1-carry", 3, 29, 92, 121); say("sol1-carry", 4, 11, 2, 9, 3, 8, 9, 2)
say("sol1-carry", 5, len(elev), 121, len(low), len(elev)); say("sol1-carry", 6, ANS, "Choice " + "ABCDE"[CORRECT])

# Solution 2: 11 x digit total
assert all(n + rev(n) == 11 * tot(n) for n in N) and 10 + 1 == 11
T = {t: 11 * t for t in range(1, 19)}
assert all(pal(T[t]) for t in range(1, 10)) and [t for t in range(10, 19) if pal(T[t])] == [11]
say("sol2", 3, 1, 9, T[1], T[2], T[9]); say("sol2", 4, 10, 18, T[10], T[11], T[18])
assert all(T[t] // 100 == 1 for t in range(10, 19)) and [T[t] for t in range(10, 19) if T[t] % 10 == 1] == [121]
say("sol2", 5, 1, 121, 1, 11)
per = {t: [n for n in N if tot(n) == t] for t in range(1, 19)}
assert all(len(per[t]) == t for t in range(1, 10)) and per[4] == [13, 22, 31, 40]
say("sol2", 6, 4, 1, 4, len(per[4]), 9)
assert sum(range(1, 10)) == 45
say("sol2", 7, 1, 2, 9, 45, len(per[11]), 11, ANS)

# Traps, as spoken
assert len(low) == CHOICES[0]; say("traps", 0, "Choice A", 45, 121)
assert len(low) + 1 == CHOICES[1]; say("traps", 1, "Choice B", 46, 1); say("traps", 2, len(elev), 121)
assert len(low) + 9 == CHOICES[3] and 11 - 1 == 10; say("traps", 3, "Choice D", 54, 9, 11, 1, 10)
assert len(N) == CHOICES[4]; say("traps", 4, "Choice E", 90, 11)
assert 39 + rev(39) == 39 + 93 == 132 == 12 * 11 and not pal(132)
say("traps", 5, 39, 93, 132, "twelve elevens")

# Variant: even numbers only
v = [n for n in good if n % 2 == 0]
V = len(v)
cnt = {b: [n // 10 for n in low if n % 10 == b] for b in range(0, 10, 2)}
assert cnt[0] == list(range(1, 10)) and [len(c) for c in cnt.values()] == [9, 7, 5, 3, 1] and sum(map(len, cnt.values())) == 25
say("variant-answer", 0, *cnt); say("variant-answer", 1, 0, 1, 9, len(cnt[0]))
say("variant-answer", 2, *[x for b in (2, 4, 6, 8) for x in (b, len(cnt[b]))], 25)
e = sorted((n for n in elev if n % 2 == 0), reverse=True)
say("variant-answer", 3, 11, *e, len(e))
assert V == 25 + len(e) == 29
say("variant-answer", 4, V)

hidden("fifty-three", SC["sol1-carry"][6], "sol1-setup")
hidden("twenty-nine", SC["variant-answer"][4], "variant")
print("answer", ANS, "| variant", V, v)
