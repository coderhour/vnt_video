"""Verify every number in 2026-12-24-max-more-twos-than-ones. Spoken lines are rebuilt from computed values and must be in narration.json."""
import json, os
from itertools import product
from math import comb

HERE = os.path.dirname(os.path.abspath(__file__))
LINES = [l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty".split()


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


def climbs(n):
    return [c for m in range(1, n + 1) for c in product((1, 2), repeat=m) if sum(c) == n]


CHOICES = [7, 21, 22, 28, 29]
A = climbs(12)
good = [c for c in A if c.count(2) > c.count(1)]
bank("amc_practice_amc8_counting_template:c1-812", len(good))
said(f"{w(len(good))} ways! Choice {'ABCDE'[CHOICES.index(len(good))]}")

mix = sorted({(c.count(2), c.count(1)) for c in A}, reverse=True)
assert mix == [(6 - t, 2 * t) for t in range(7)]          # each trade: one two fewer, two ones more
for t in range(3):
    said(f"{w(mix[t][0])} twos and {w(mix[t][1])} ones")
assert [a > b for a, b in mix] == [True, True, False, False, False, False, False]
assert mix[2][0] == mix[2][1] and all(a < b for a, b in mix[3:])
five = [c for c in good if c.count(2) == 5]
assert len([c for c in good if c.count(2) == 6]) == 1 and {len(c) for c in five} == {7}
first = [sum(c.index(1) == i for c in five) for i in range(6)]
assert first == [6, 5, 4, 3, 2, 1]
said(" plus ".join(map(w, first)) + f" is {w(len(five))} ways"); said(f"one plus {w(len(five))}")

# solution 2
assert all(b > 4 for a, b in mix if a < 4)      # fewer than four twos: more ones than the tie has
assert 2 + 1 == 3 and 12 // 3 == 4 and min(c.count(2) for c in good) == 5 and max(c.count(2) for c in A) == 6
assert 7 * 6 // 2 == len(five) == comb(7, 2)
said(f"Seven times six is {w(7 * 6)}"); said(f"halve it: {w(len(five))}")

# traps
assert CHOICES[1] == len(five) and CHOICES[0] == len(five[0])
assert CHOICES[3] == 8 * 7 // 2 and CHOICES[4] == 8 * 7 // 2 + 1
said(f"Eight times seven, halved, is {w(8 * 7 // 2)}")

# variant
V = [c for c in climbs(10) if c.count(2) > c.count(1)]
vm = {a: sum(c.count(2) == a for c in V) for a in {c.count(2) for c in V}}
assert vm == {5: 1, 4: 15} and 6 * 5 // 2 == 15 and {len(c) for c in V if c.count(2) == 4} == {6}
assert 3 * 2 + 4 * 1 == 10
said(f"halved, is {w(vm[4])} ways"); said(f"{w(vm[5])} plus {w(vm[4])}"); said(f"{w(len(V))} ways!")
print("all checks pass:", len(good), "variant", len(V))
