"""Verify every number in 2026-12-24-ella-shadow-tip-walk. Spoken lines are rebuilt from computed values and must be in narration.json."""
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


UNIT = "meters"
CHOICES = [2, 6, 8, 9, 24]


def tip(lamp, person, d):
    """ray from (0, lamp) past (d, person) meets the ground here"""
    slope = (F(person) - F(lamp)) / F(d)
    return -F(lamp) / slope


def dec(x):
    """4.8 as spoken"""
    t = F(x) * 10
    assert t.denominator == 1
    return f"{w(t.numerator // 10)} point {w(t.numerator % 10)}"


L, E, WALK = F(48, 10), F(12, 10), 6
moves = {tip(L, E, d + WALK) - tip(L, E, d) for d in (F(1, 2), 1, 2, 3, 7, F(41, 3), 50)}
assert len(moves) == 1                       # the same for every start
ans = int(*moves)
bank("amc_practice_amc8_mock_test_template:c2-934", ans)
said(f"post {dec(L)} meters tall"); said(f"Ella is {dec(E)} meters tall")
r = L / E
assert r == 4
said(f"{w(4)} times {dec(E)} is {dec(L)}")
for d in (1, 3, 9, 20):
    t = tip(L, E, d)
    assert t / 4 == t - d and d == 3 * t / 4 and t - d == F(d, 3)       # shadow 1 part, distance 3 parts
grow = F(WALK, 3)
assert grow == 2 and 4 * grow == ans
# the test start
a, b = tip(L, E, 3), tip(L, E, 9)
assert (a, b, b - a) == (4, 12, 8) and F(3, 3) == 1 and F(9, 3) == 3
said(f"Say she starts {w(3)} meters from the post. Each part is one, so the tip is at {w(int(a))}")
said(f"she's at {w(3 + WALK)}. Each part is {w(3)}, so the tip is at {w(int(b))}. That's {w(int(b - a))} more")
# solution 2
said(f"The post is {w(int(L / E))} Ellas tall, so this triangle is {w(int((L - E) / E))} Ellas tall"); assert E / (L - E) == F(1, 3)
assert WALK + grow == ans
# traps
assert CHOICES[0] == grow and CHOICES[1] == WALK and CHOICES[4] == WALK * r and CHOICES[3] - WALK == 3 != grow
# variant
vm = {tip(30, 5, d + 10) - tip(30, 5, d) for d in (1, 5, 8, 33)}
assert vm == {12} and 30 == 6 * 5 and F(10, 5) == 2 and 6 * 2 == 12
said(f"{w(12)} feet!")
# off-scale figure before the pause (px): walk arrow as a ruler must not give the answer
post, ella, walk = 480, 200, 300
slide = tip(post, ella, 200 + walk) - tip(post, ella, 200)
for px, label in ((walk, F(6)), (post, L), (ella, E)):          # every labelled length used as a ruler
    m = slide * label / px
    assert min(CHOICES, key=lambda c: abs(c - m)) != ans, float(m)
# variant street (px): post 480, Omar 170, walk 240
slide = tip(480, 170, 160 + 240) - tip(480, 170, 160)
for px, label in ((240, 10), (480, 30), (170, 5)):
    assert abs(slide * label / px - 12) > 1
print("all checks pass:", ans, "variant", vm)
