BANK, QID = "amc_practice_amc8_number_theory_template", "c1-383"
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
from math import lcm
empty = lambda ps, N: [d for d in range(1, N + 1) if all(d % p for p in ps)]
E_ = empty((2, 3, 4, 5), 100)
assert len(E_) == ANS == 26 and bank["correct_index"] == 1 and E_ == empty((2, 3, 5), 100)
said("Is it " + seq(CH, ", or "))
# solution 1, crossing out in order
left = set(range(1, 101)); new = []
for p in (2, 4, 3, 5):
    g = {d for d in left if d % p == 0}; new.append(len(g)); left -= g
    if p == 3: assert len(left) == 33
assert new == [50, 0, 17, 7] and len(left) == 26
assert 100 // 3 == 33 and 100 % 3 == 1 and 100 // 6 == 16 and 33 - 16 == 17 and 50 - 17 == 33
assert 6 * 16 == 96 <= 100 < 6 * 17
said("Six times sixteen is ninety-six")
dee = [d for d in range(1, 101) if d % 5 == 0 and d % 2]
assert len(dee) == 10 and dee[0] == 5 and dee[-1] == 95
both = [d for d in dee if d % 3 == 0]; assert len(both) == 3
said(seq(both) + " are Bo's days too")
# solution 2
assert lcm(2, 3, 5) == 30
b = empty((2, 3, 5), 30); assert len(b) == 8; said("the empty ones are " + seq(b))
tail = [d for d in E_ if d > 90]; assert tail == [91, 97] and [d - 90 for d in tail] == [x for x in b if x <= 10]
assert sum(d <= 90 for d in E_) == 24
said("only one and seven are empty there, so ninety-one and ninety-seven")
# traps
assert CH[0] == 100 // 5
assert 100 * 1 * 2 * 4 / (2 * 3 * 5) > 26.5 and round(100 * 8 / 30) == CH[2] == 27 and 100 * 8 - 26 * 30 == 20  # 26 and 20/30
assert len(empty((2, 3), 100)) == 33 < CH[3] == 34
assert len(empty((2, 4, 5), 100)) == 50 - 10 == CH[4] == 40
# variant
assert len(empty((3, 5, 6), 90)) == 48 and (90 // 3, 90 // 5, 90 // 15) == (30, 18, 6) and 30 + 18 - 6 == 42 and 90 - 42 == 48
said("Forty-eight days!")
print("ok", ANS, 48)
