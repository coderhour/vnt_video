"""Verify arithmetic:c1-142. Run: python3 verify.py"""
import json, os, re
from fractions import Fraction as F
from itertools import combinations, permutations, product
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
FLAT = [(s["id"], l) for s in N["scenes"] for l in s["lines"]]
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if isinstance(n, F):
        return w(n.numerator) + " over " + w(n.denominator)
    if n < 20:
        return ONES[n]
    if n < 100:
        return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000:
        return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, text):
    """The scene really says this; the numbers in `text` are computed."""
    assert text.lower() in " ".join(SC[scene]).lower(), (scene, text)


def reveal(scene, phrase):
    """`phrase` opens a line of `scene`, and no earlier line has it (the choice list and shown points aside)."""
    for sid, l in FLAT:
        if sid == scene and l.lower().startswith(phrase):
            return
        assert sid == "question" or phrase not in l.lower(), l
    raise AssertionError(phrase)


def digs(x, n):  # first n digits after the point, exact
    out, r = [], x - int(x)
    for _ in range(n):
        r *= 10
        out.append(int(r)); r -= int(r)
    return out


def ones(q, n):
    a = digs(F(1, q), n)
    assert set(a) <= {0, 1}
    return a


choices, ci = [12, 18, 22, 24, 36], 2
said("question", ", ".join(map(w, choices[:4])) + ", or " + w(choices[4]))
rows = [ones(q, 12) for q in (9, 99, 999)]
tot = digs(F(1, 9) + F(1, 99) + F(1, 999), 12)
assert sum(tot) == choices[ci]
for q, k in ((9, 1), (99, 2), (999, 3), (9999, 4)):
    assert divmod(10 ** k, q) == (1, 1)
    assert [i + 1 for i, x in enumerate(ones(q, 60)) if x] == list(range(k, 61, k))
assert [sum(c) for c in zip(*rows)] == tot and max(tot) < 10  # no carries
assert digs(F(1, 9) + F(1, 99) + F(1, 999), 600) == tot[:6] * 100
said("sol1-add", "We get " + ", ".join(map(w, tot[:6])))
said("sol1-answer", " plus ".join(map(w, tot[:6])) + " is " + w(sum(tot[:6])))
said("sol1-answer", "two times " + w(sum(tot[:6])))
reveal("sol1-answer", "twenty-two!")
r = [sum(x) for x in rows]
said("sol2", " plus ".join(map(w, r)) + " is " + w(sum(r)))
# Traps
assert r[0] == choices[0] and r[0] + r[1] == choices[1] and r[0] + r[1] + r[1] == choices[3] and 3 * 12 == choices[4]
full = [i + 1 for i, x in enumerate(tot) if x == 3]
said("traps", "only at places " + " and ".join(map(w, full)))
# Variant
vr = [sum(ones(q, 20)) for q in (9, 99, 9999)]
vt = digs(F(1, 9) + F(1, 99) + F(1, 9999), 20)
assert sum(vt) == sum(vr) == 35 and max(vt) == 3
said("variant-answer", " plus ".join(map(w, vr)) + " is")
reveal("variant-answer", "thirty-five!")
# Checker: the last fraction's ones, and the variant rows as spoken
said("traps", f"only {w(r[2])} fit in twelve places"); said("variant-answer", f"One over ninety-nine has {w(vr[1])}, and the new fraction has {w(vr[2])}")
# Reviewer: the digits drawn in the scenes
tsx = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
for name, row in zip(("R1", "R2", "R3", "TOT"), rows + [tot]):
    assert f"{name} = '{''.join(map(str, row))}'" in tsx, name
for name, q in (("V1", 9), ("V2", 99), ("V3", 9999)):
    unit, k = re.search(name + r" = '(\d+)'\.repeat\((\d+)\)", tsx).groups()
    assert unit * int(k) == "".join(map(str, ones(q, 20))), name
print("ok: C 22; variant 35")
