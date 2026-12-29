BANK, QID = "amc_practice_amc8_number_theory_template", "c1-618"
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
from math import prod
def v(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
def zeros(ns): s = str(prod(ns)); return len(s) - len(s.rstrip("0"))
keep = lambda N: [n for n in range(1, N + 1) if n % 4]
K = keep(30)
assert zeros(K) == ANS == 6 and bank["correct_index"] == 2
said("So " + seq([n for n in range(1, 31) if n % 4 == 0]) + " are out", "Is it " + seq(CH, ", or "))
tw = [n for n in K if n % 2 == 0]; fv = [n for n in K if n % 5 == 0]
assert tw == list(range(2, 31, 4)) and len(tw) == 8 and all(v(n, 2) == 1 for n in tw)
assert len(fv) == 5 and sum(v(n, 5) for n in fv) == 6 and [n for n in fv if v(n, 5) > 1] == [25]
said("multiples of five are " + seq(fv))
assert 30 // 5 == 6 and sum(v(n, 5) for n in range(1, 31)) == 7 == zeros(range(1, 31))
assert [n for n in range(4, 31, 4) if n % 5 == 0] == [20] and v(20, 5) == 1
# traps
assert CH[0] == 4 < len(fv) and CH[1] == len(fv) and CH[3] == zeros(K + [20]) == 7 and CH[4] == sum(v(n, 2) for n in K) == 8
assert sum(v(n, 2) for n in keep(30)) - ANS == 2  # left-over twos
said("The other two are left over")
# variant
K = keep(45); tw = [n for n in K if n % 2 == 0]; fv = [n for n in K if n % 5 == 0]
assert zeros(K) == 8 and len(tw) == 11 and tw[:3] == [2, 6, 10] and tw[-1] == 42 and all(v(n, 2) == 1 for n in tw)
assert len(fv) == 7 and sum(v(n, 5) for n in fv) == 8
said("The fives: " + seq(fv), "Eight zeros!")
# the tile lists typed into the scenes
src = open(D + "/Composition.tsx").read()
for l in ([n for n in range(4, 31, 4)], tw, fv, [n for n in range(5, 31, 5)]): assert str(l) in src, l
k30 = [n for n in range(1, 31) if n % 4]
for a, l in (("lit(", [n for n in k30 if n % 2 == 0]), ("a(t", [n for n in k30 if n % 5 == 0])):
    row = [x for x in src.splitlines() if "g4(30, -99, {" in x and a in x][0]
    assert [int(n) for n in re.findall(r"(\d+): " + re.escape(a), row)] == l
print("ok", ANS, 8)
