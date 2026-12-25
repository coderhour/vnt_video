"""Verify every number in 2026-12-24-leo-no-double-leaps. Spoken lines are rebuilt from computed values and must be in narration.json."""
import json, os
from itertools import combinations, product
from fractions import Fraction as F
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n >= 100:
        return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")


def said(text):
    """text (built from computed numbers) is spoken in some line"""
    assert any(text.lower() in l.lower() for l in LINES), text


def lst(ns, last=" or "):
    ns = [w(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]


def bank(qid, answer):
    """choices as in the bank (copied, order kept)"""
    p, q = qid.split(":")
    f = f"/home/brad/code/vnt/priv/quiz_banks/{p}.json"
    if os.path.exists(f):
        d = json.load(open(f))
        q = next(x for x in d["questions"] if x["id"] == q)
        got = [int(c.strip("\\()")) for c in q["choices"]]
        assert got == CHOICES and got[q["correct_index"]] == answer
    said(lst(CHOICES, ", or ") + "?")
    said(f"{w(answer)} {UNIT}! Choice {'ABCDE'[CHOICES.index(answer)]}")


UNIT = "ways"
CHOICES = [18, 19, 20, 21, 34]


def climbs(n):
    return [c for m in range(1, n + 1) for c in product((1, 2), repeat=m) if sum(c) == n]


def ok(c):
    return all(a + b < 4 for a, b in zip(c, c[1:]))


def groups(n):
    return {k: sum(c.count(2) == k and ok(c) for c in climbs(n)) for k in range(n // 2 + 1)}


A = climbs(8)
good = [c for c in A if ok(c)]
bank("amc_practice_amc8_mixed_template:c1-497", len(good))
for c, fine in (((1, 2, 1, 1, 2, 1), True), ((1, 1, 2, 2, 1, 1), False)):
    assert sum(c) == 8 and ok(c) == fine
    said(", ".join(map(w, c)))

# solution 1: gaps
g = groups(8)
assert g == {0: 1, 1: 7, 2: 10, 3: 1, 4: 0}
for k in range(5):
    ones = 8 - 2 * k
    assert g[k] == comb(ones + 1, k)
said(f"Zero two-steps means {w(8)} one-steps")
said(f"One two-step leaves {w(8 - 2)} one-steps. They make {w(7)} gaps, counting both ends. {w(g[1])} ways")
said(f"Two two-steps climb {w(4)} steps, so {w(8 - 4)} one-steps are left. They make {w(8 - 4 + 1)} gaps")
said(f"{w(5)} choices for the first, then {w(4)} for the second: {w(5 * 4)}"); said(f"Halve it: {w(5 * 4 // 2)} ways")
assert 5 * 4 // 2 == g[2]
said(f"Three two-steps climb {w(6)} steps. {w(8 - 6)} one-steps are left, and they make {w(3)} gaps")
three, = [c for c in good if c.count(2) == 3]
said("That's one way: " + ", ".join(map(w, three)))
said(" plus ".join(w(g[k]) for k in range(4)) + ". So")

# solution 2: last move
f = [1, 1, 2]
assert [c for c in climbs(2) if ok(c)] == [(2,), (1, 1)] and climbs(1) == [(1,)]
for n in range(3, 9):          # good climbs ending in a two-step = any good climb to n-3, then 1, 2
    assert sorted(c for c in climbs(n) if ok(c) and c[-1] == 2) == sorted(c + (1, 2) for c in (climbs(n - 3) or [()]) if ok(c))
for n in range(3, 10):
    f.append(f[n - 1] + f[n - 3])
for n in range(1, 10):
    assert f[n] == sum(map(ok, climbs(n)))
    if 3 <= n <= 7:
        said(f"Step {w(n)}: {w(f[n - 1])} plus {w(f[n - 3])} is {w(f[n])}")
said(f"Step eight: {w(f[7])} plus {w(f[5])} is {w(f[8])} again")

# traps
assert len(A) == CHOICES[4] and len(good) - g[0] == CHOICES[0]
four, = [c for c in A if c.count(2) == 4]
assert not ok(four) and len(good) + 1 == CHOICES[2]
assert len(climbs(7)) == CHOICES[3]
said(f"{w(len(climbs(7)))}, is how many climbs go up seven steps with no rule")

# variant
v = groups(9)
assert v == {0: 1, 1: 8, 2: 15, 3: 4, 4: 0} and sum(v.values()) == f[9]
said("Six times five, halved, is " + w(6 * 5 // 2)); assert 6 * 5 // 2 == v[2] and comb(4, 3) == v[3]
said(" plus ".join(w(v[k]) for k in range(4)) + " makes"); said(f"{w(f[9])} ways!")
print("all checks pass:", len(good), "variant", f[9])
