BANK, QID = "amc_practice_amc8_arithmetic_template", "c2-184"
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
def solve(full, ta, tb):
    a = (1 - full) / ta; both = (1 - full) / tb; return a, both, both - a, 1 / (both - a)
a, both, b, t = solve(F(2, 5), 3, 2)
assert (a, both, b, t) == (F(1, 5), F(3, 10), F(1, 10), ANS) and ANS == 10 and bank["correct_index"] == 2
said("Is it " + seq(CH, ", or "))
# replay: from 2/5, A alone and A+B
assert F(2, 5) + 3 * a == 1 == F(2, 5) + 2 * (a + b) and 10 * b == 1
# solution 2, sixty liters
L = 60; full = L * F(2, 5); rest = L - full
assert (full, rest, rest / 3, rest / 2, rest / 2 - rest / 3) == (24, 36, 12, 18, 6) and F(60, 6) == 10
for L in (60, 120, 77): assert F(L) / (F(3 * L, 5) / 2 - F(3 * L, 5) / 3) == 10
# traps
assert CH[0] == 1 / a and CH[1] == 1 / (F(1, 2) - F(1, 3)) == F(3, 5) / b == 6
assert CH[3] == 1 / (F(2, 5) / 2 - F(2, 5) / 3) == 15
assert F(60, CH[4]) == 2 and (12 + 2) * 2 == 28 < 36
# variant
a, both, b, t = solve(F(1, 4), 6, 4)
assert (a, both, b, t) == (F(1, 8), F(3, 16), F(1, 16), 16) and F(1, 8) == F(2, 16)
said("Sixteen hours!")
# drawn water: every job in Composition.tsx ends where the story says (open pipes, start level, hours -> end level)
SRC = open(D + "/Composition.tsx").read()
RATES = {n: (F(x), F(y)) for n, x, y in re.findall(r"const (\w+): Rate = \{ A: ([\d /]+), B: ([\d /]+) \}", SRC.replace(" / ", "/"))}
assert RATES == {"MAIN": (F(1, 5), F(1, 10)), "QUARTER": (F(1, 8), F(1, 16)), "SLOW": (F(1, 5), F(2, 60))}
jobs = re.findall(r"rate: (\w+), open: '(\w+)', from: ([\d.]+), hours: (\d+)", SRC)
assert len(jobs) == SRC.count("rate: MAIN") + SRC.count("rate: QUARTER") + SRC.count("rate: SLOW") == 20
for r_, op, fr, h in jobs:
    end = F(fr) + int(h) * sum(RATES[r_]["AB".index(p)] for p in op)
    want = {"0": 0}.get(h, F(2, 5) + F(28, 60) if (r_, op) == ("SLOW", "AB") else 1)
    assert end == want, (r_, op, fr, h, end)
    assert F(fr) in (0, F(1, 4) if r_ == "QUARTER" else F(2, 5))
# before each pause no pipe runs and only the given levels are drawn
for a_, b_ in (("const Question:", "// ---------- solution 1"), ("const Variant:", "const VarAnswer:")):
    pre = SRC[SRC.index(a_):SRC.index(b_)]
    assert "'on'" not in pre and '"on"' not in pre and "run(" not in pre
    assert set(re.findall(r"level=\{([^}]*)\}", pre)) <= {"0", "0.4" if a_ == "const Question:" else "0.25"}
print("ok", ANS, t)
