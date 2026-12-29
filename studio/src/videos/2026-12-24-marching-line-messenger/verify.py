BANK, QID = "amc_practice_amc8_arithmetic_template", "c2-147"
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
T = " ".join(l for s in json.load(open(D + "/narration.json"))["scenes"] for l in s["lines"])
_o = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_t = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return _o[n]
    if n < 100: return _t[n // 10] + ("-" + _o[n % 10] if n % 10 else "")
    return _o[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
def seq(ns, last=" and "):
    a = [w(n) for n in ns]
    return ", ".join(a[:-1]) + last + a[-1]
def said(*xs):
    for x in xs: assert x.lower() in T.lower(), "not in narration: " + x
bank = [q for q in json.load(open("/home/brad/code/vnt/priv/quiz_banks/" + BANK + ".json"))["questions"] if q["id"] == QID][0]
CH = [int(re.sub(r"\D", "", c)) for c in bank["choices"]]
ANS = CH[bank["correct_index"]]
from fractions import Fraction as F
def sim(L, m, r):
    """exact event simulation on the ground, in 1/60 s steps; returns the two leg times and the meeting marks"""
    d = F(1, 60); t = F(0); x = F(0); out = []
    while x < L + m * t: t += d; x += r * d
    assert x == L + m * t; out.append((t, x)); t1 = t
    while x > m * t: t += d; x -= r * d
    assert x == m * t; out.append((t - t1, x)); return out
(a, xa), (b, xb) = sim(210, 2, 5)
assert a + b == ANS == 100 and bank["correct_index"] == 3
assert (a, b, xa, xb) == (70, 30, 350, 200) and 2 * a == 140 and 5 * b == 150 and 2 * b == 60
assert 5 - 2 == 3 and 5 + 2 == 7 and F(210, 3) == a and F(210, 7) == b
said(f"{w(210)} divided by {w(3)} is {w(int(a))}", f"{w(210)} divided by {w(7)} is {w(int(b))}", "choices are " + seq(CH, ", and "),
     f"five times seventy, or {w(int(5 * a))}", f"two times seventy, or {w(int(2 * a))}", f"{w(int(xb))} meter mark")
# solution 2, second leg on its own: 350 - 5n = 140 + 2n
n = (xa - 2 * a) / (5 + 2); assert n == b and xa - 5 * n == 2 * a + 2 * n == xb and xa - 2 * a == 210
said("three hundred fifty minus five n", "one hundred forty plus two n", "seven n is two hundred ten", f"So n is {w(int(n))}", "is one hundred seconds again")
# traps
assert CH == [F(210, 7) * 2, a, F(420, 5), 100, 2 * a]
# variant
(a, _), (b, _) = sim(120, 1, 4)
assert (a, b, a + b) == (40, 24, 64)
said("Forty plus twenty-four makes", "Sixty-four seconds!")
print("ok", ANS, a + b)
# drawn motion: every leg plays at the one PACE, no leg is stretched to its own cue (review.md 1)
_src = open(D + "/Composition.tsx").read()
assert "const PACE = 0.5;" in _src and _src.count("lin(f,") == 1, "a leg is timed on its own"
