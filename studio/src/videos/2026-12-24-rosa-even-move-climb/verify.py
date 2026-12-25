"""Verify every number in 2026-12-24-rosa-even-move-climb. Spoken lines are rebuilt from computed values and must be in narration.json."""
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


CHOICES = [8, 10, 11, 13, 21]
A = climbs(7)
even = [c for c in A if len(c) % 2 == 0]
bank("amc_practice_amc8_counting_template:c1-806", len(even))
said(f"{w(len(even))} ways! Choice {'ABCDE'[CHOICES.index(len(even))]}")

ex = (2, 2, 1, 1, 1)
assert ex in A and len(ex) % 2 == 1
said("like " + ", ".join(map(w, ex))); said(f"That's {w(len(ex))} moves")
assert all(len(c) == 7 - c.count(2) for c in A)
said("can use " + lst(sorted({c.count(2) for c in A})) + " two-steps"); assert 4 * 2 == 8 > 7
mv = sorted({len(c) for c in A}, reverse=True)
said("gives " + lst(mv) + " moves"); said("Only " + lst([m for m in mv if m % 2 == 0], " and ") + " are even")
by = {m: [c for c in A if len(c) == m] for m in mv}
assert all(c.count(2) == 1 and c.count(1) == 5 for c in by[6]) and sorted(c.index(2) for c in by[6]) == list(range(6))
assert all(c.count(2) == 3 and c.count(1) == 1 for c in by[4]) and sorted(c.index(1) for c in by[4]) == list(range(4))
said(f"{w(len(by[6]))} plus {w(len(by[4]))}")

# solution 2: (even, odd) per step, recurrence against brute force
E, O = [1, 0], [0, 1]
for n in range(2, 8):
    E.append(O[n - 1] + O[n - 2]); O.append(E[n - 1] + E[n - 2])
for n in range(1, 8):
    c = climbs(n)
    assert (E[n], O[n]) == (sum(len(x) % 2 == 0 for x in c), sum(len(x) % 2 for x in c))
assert (E[2], O[2]) == (1, 1) and list(zip(E, O)) == [(1, 0), (0, 1), (1, 1), (2, 1), (2, 3), (4, 4), (7, 6), (10, 11)]
eo = lambda n: f"Step {w(n)}: " + ({1: "one", 4: "four"}[E[n]] + " of each" if E[n] == O[n] else f"{w(E[n])} even, {w(O[n])} odd")
for n in range(1, 7):
    said(eo(n))
said(f"{w(O[5])} plus {w(O[6])}, which is {w(E[7])} even ways")

# traps
said(f"Choices A and D, {w(len(climbs(5)))} and {w(len(climbs(6)))}, count every way up just five steps, or just six")
assert len(climbs(5)) == CHOICES[0] and len(climbs(6)) == CHOICES[3]
odd = len(A) - len(even)
assert odd == CHOICES[2] and len(A) == CHOICES[4]
said(f"Seven moves gives {w(len(by[7]))} way, and five moves gives {w(len(by[5]))} more. That's {w(odd)}")
said(f"{w(len(A))}, counts every way up: the {w(len(even))} even ones and the {w(odd)} odd ones")

# variant
V = climbs(8); vm = sorted({len(c) for c in V}, reverse=True)
said("run " + ", ".join(map(w, vm)) + "."); said("ones are " + lst([m for m in vm if m % 2 == 0], " and "))
cnt = {m: sum(len(c) == m for c in V) for m in vm}
assert max(c.count(2) for c in V) == 4 and cnt[8] == cnt[4] == 1 and cnt[6] == comb(6, 2) == 6 * 5 // 2
assert all(c.count(2) == 2 and c.count(1) == 4 for c in V if len(c) == 6)
said(f"Halve it: {w(cnt[6])}"); said(f"{w(cnt[8])} plus {w(cnt[4])} plus {w(cnt[6])}")
ans = sum(v for m, v in cnt.items() if m % 2 == 0)
said(f"{w(ans)} ways!")
print("all checks pass:", len(even), "variant", ans)
