"""Verify amc_practice_amc8_arithmetic_template:c1-962 (Mia, ends at 92): brute force plus every spoken number."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
SC = {s["id"]: " ".join(s["lines"]).lower() for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """whole number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def lst(ns, last=" and "):
    """spoken list: a, b and c"""
    return ", ".join(map(w, ns[:-1])) + last + w(ns[-1])


def said(scene, text):
    assert text.lower() in SC[scene], (scene, text)


CHOICES, CORRECT = [4, 5, 6, 7, 8], 2


def picks(add, sub, end, lo=1, mlo=2):
    return [n for n in range(lo, 500) if any((n + add) * m - sub == end for m in range(mlo, 500))]


def pairs(n): return [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a * a <= n]


P = picks(6, 4, 92)
assert len(P) == CHOICES[CORRECT] == 6
fac = [n + 6 for n in P]
assert 92 + 4 == 96
said("sol1-fit", lst(fac)); said("sol1-fit", lst(P, " or "))
for a, b in pairs(96): said("sol1-list", f"{w(a)} and {w(b)}")
assert len(pairs(96)) == 6
miss = [a for a in range(1, 10) if 96 % a]
assert miss == [5, 7, 9] and 10 * 10 > 96                                   # why the pair list stops
said("sol1-list", lst(miss) + " don't divide")
out = [a for a in range(1, 7) if 96 % a == 0]
said("sol1-fit", "cross out " + lst(out))
assert (P[0] + 6) * 12 - 4 == 92 and P[0] == 2
said("sol1-fit", "two plus six is eight, times twelve is ninety-six, minus four is ninety-two")
# solution 2: multipliers
M = [m for m in range(2, 97) if 96 % m == 0 and 96 // m >= 7]
assert M == [2, 3, 4, 6, 8, 12] and sorted(96 // m for m in M) == fac
for m in M: said("sol2", f"{w(m)} gives {w(96 // m)}")
said("sol2", lst([m for m in range(2, 12) if 96 % m]) + " don't divide")
assert min(m for m in range(13, 97) if 96 % m == 0) == 16 and 96 // 16 - 6 == 0
assert all(96 // k < 6 for k in range(17, 97))                               # "bigger multipliers give even less than six"
# traps
assert len(picks(6, 4, 92, mlo=1)) == 7 and len(picks(6, 4, 92, lo=0, mlo=1)) == 8
big = [b for a, b in pairs(96) if b != 96]
assert len(big) == 5 and set(fac) - set(big) == {8}
stop = {x for p in pairs(96) if p != (8, 12) for x in p} & set(fac)
assert len(stop) == 4
# variant
Q = picks(4, 5, 67)
assert len(Q) == 7 and 67 + 5 == 72
said("variant-answer", lst([n + 4 for n in Q])); said("variant-answer", "seven possible picks")
for a, b in pairs(72): said("variant-answer", f"{w(a)} and {w(b)}")
assert len(pairs(72)) == 6 and pairs(72)[-1] == (8, 9)                       # 8 and 9 are neighbours: the pairs stop
said("variant-answer", lst([a for a in range(1, 9) if 72 % a]) + " don't divide it")
said("variant-answer", lst([a for a in range(1, 5) if 72 % a == 0]) + " are out")
print("answer", len(P), P, "variant", len(Q), Q)
