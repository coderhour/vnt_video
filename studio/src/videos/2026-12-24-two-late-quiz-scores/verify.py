BANK, QID = "amc_practice_amc8_mock_test_template", "c2-709"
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
dots = {}
for cx, cy in re.findall(r'<circle cx="(\d+)" cy="(\d+)"', bank["figure"]):
    v = (int(cx) - 40) // 36; assert (int(cx) - 40) % 36 == 0; dots[v] = dots.get(v, 0) + 1
S = sorted(v for v, n in dots.items() for _ in range(n))
assert len(S) == 9; said("left to right: " + seq(S, ", "), "Is it " + seq(CH, ", or "))
med = lambda L: sorted(L)[len(L) // 2]
def meds(S): return sorted({med(S + [x, y]) for x in range(11) for y in range(11)})
M = meds(S)
assert len(M) == ANS == 6 and bank["correct_index"] == 2 and M == list(range(4, 10))
said("So " + seq(M) + " can all be the median")
assert med(S + [0, 0]) == S[3] == 4 and med(S + [10, 10]) == S[5] == 9
assert min(M) == med(S + [0, 0]) and max(M) == med(S + [10, 10])  # the ends really are the extremes
assert sorted(S + [0])[:5] == [0, 1, 2, 3, 4]
assert all(med(S + [0, k]) == k for k in range(4, 9))
# solution 2: 3 lowest / 3 highest trimmed never changes the median
core = S[3:6]; assert core == [4, 8, 9]
assert all(med(S + [x, y]) == med(core + [x, y]) for x in range(11) for y in range(11))
# traps
assert CH == [len({M[0], M[-1]}), 9 - 4, 6, len(set(S)), 11]
# variant
V = [1, 2, 2, 5, 9, 9, 10]; MV = meds(V)
assert MV == list(range(2, 10)) and len(MV) == 8
said("scored " + seq(V))
assert med(V + [0, 0]) == V[2] == 2 and med(V + [10, 10]) == V[4] == 9
assert sorted(V + [0])[:4] == [0, 1, 2, 2] and all(med(V + [0, k]) == k for k in (3, 4, 5))
assert sorted(V + [10])[:4] == [1, 2, 2, 5] and all(med(V + [10, k]) == k for k in (6, 7, 8))
# bank explanation slip: new scores k and 10 do NOT give median k (k and 0 do)
assert med(S + [5, 10]) == 8
print("ok", ANS, len(MV))
