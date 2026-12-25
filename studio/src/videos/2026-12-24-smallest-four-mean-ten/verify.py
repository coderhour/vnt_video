"""Verify amc_practice_amc8_mock_test_template:c3-115 (six numbers, mean 10, smallest 4): brute force plus every spoken number."""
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


from itertools import combinations
CHOICES, CORRECT = [13, 14, 15, 17, 20], 1


def lists(k, mean, lo, top):
    """k different whole numbers, smallest lo, largest top, given mean"""
    return [(lo,) + c + (top,) for c in combinations(range(lo + 1, top), k - 2) if lo + sum(c) + top == k * mean]


def best(k, mean, lo): return next(t for t in range(lo + 1, 200) if lists(k, mean, lo, t))


A = best(6, 10, 4)
assert A == CHOICES[CORRECT] == 14
assert 6 * 10 == 60 and 60 - 4 == 56
p13 = list(range(9, 14))
assert sum(p13) == 5 * 11 == 55 == 56 - 1 and max(sum(c) for c in combinations(range(5, 14), 5)) == 55
said("sol1-test", lst(p13))
assert lists(6, 10, 4, 14) and (4, 9, 10, 11, 12, 14) in lists(6, 10, 4, 14) and 9 + 10 + 11 + 12 + 14 == 56
# solution 2: distances from ten
d = [x - 10 for x in p13]
assert d == [-1, 0, 1, 2, 3] and sum(d) == 5 and 10 - 4 == 6 and sum(x - 10 for x in (9, 10, 11, 12, 14)) == 6
# traps
assert 4 + sum(p13) == 59
for L in ([4, 8, 10, 11, 12, 15], [4, 8, 9, 10, 12, 17], [4, 6, 8, 10, 12, 20]):
    assert sum(L) == 60 and len(set(L)) == 6 and min(L) == 4 and max(L) in CHOICES and max(L) > A
    said("traps", lst(L))
# variant
V = best(5, 20, 8)
assert V == 25 and 5 * 20 == 100 and 100 - 8 == 92
assert sum(range(21, 25)) == 90 == 92 - 2
said("variant-answer", lst(list(range(21, 25)))); said("variant-answer", lst([21, 22, 24, 25]))
assert (8, 21, 22, 24, 25) in lists(5, 20, 8, 25)
print("answer", A, "variant", V)
