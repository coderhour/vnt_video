"""Verify amc_practice_amc8_counting_template:c1-918: 6 flips, exactly 3 heads, no HHH."""
import json, os
_N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _N["scenes"]}
_U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """integer -> spoken words"""
    if n < 20: return _U[n]
    if n < 100: return _T[n // 10] + ("-" + _U[n % 10] if n % 10 else "")
    return _U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(scene, i, *parts):
    """line i of the scene contains every part, built below from COMPUTED numbers"""
    for p in parts:
        assert p.lower() in LINES[scene][i].lower(), (scene, i, p, LINES[scene][i])


from collections import Counter
from fractions import Fraction as F
from itertools import product
CHOICES, CORRECT = [F(1, 16), F(3, 16), F(1, 4), F(5, 16), F(1, 2)], 2
fr = lambda q: f"{w(q.numerator)} over {w(q.denominator)}"


def lists(n): return ["".join(p) for p in product("HT", repeat=n)]


def split(n):
    three = [x for x in lists(n) if x.count("H") == 3]
    return three, [x for x in three if "HHH" in x], [x for x in three if "HHH" not in x]


A = lists(6); three, bad, good = split(6)
ans = F(len(good), len(A))
assert ans == CHOICES[CORRECT] == F(1, 4)
assert (len(A), len(three), len(bad), len(good)) == (64, 20, 4, 16)
said("asked", 0, w(len(A)))
assert 6 * 5 * 4 == 120 and 3 * 2 * 1 == 6 and 120 // 6 == len(three)
said("sol1-all", 2, w(120)); said("sol1-all", 4, f"{w(120)} over {w(6)} is {w(len(three))}")
st = [x.index("HHH") + 1 for x in bad]
assert sorted(st) == [1, 2, 3, 4]; said("sol1-bad", 1, "one, two, three or four")
said("sol1-bad", 2, f"{w(len(bad))} lists are bad", f"{w(20)} minus {w(4)} leaves {w(len(good))}")
said("sol1-bad", 3, f"{w(16)} over {w(64)}"); said("sol1-bad", 4, fr(ans), "choice " + "ABCDE"[CORRECT])
# solution 2: heads per gap around the 3 tails
g = Counter(tuple(sorted(map(len, x.split("T")), reverse=True)) for x in three)
assert g == {(3, 0, 0, 0): 4, (1, 1, 1, 0): 4, (2, 1, 0, 0): 12} and 4 * 3 == 12
apart, mixed = g[1, 1, 1, 0], g[2, 1, 0, 0]
said("sol2", 3, w(apart) + " ways"); said("sol2", 4, w(mixed) + " ways"); said("sol2", 5, f"{w(apart)} plus {w(mixed)} is {w(len(good))}")
# traps
for i, n in enumerate((len(three), len(bad), mixed)):
    q = F(n, 64); said("traps", i, f"{fr(q)} is {w(n)} over {w(64)}"); assert q in CHOICES
said("traps", 2, w(apart) + " lists"); said("traps", 3, fr(F(1, 2))); said("traps", 4, w(len(three)))
assert {F(20, 64), F(4, 64), F(12, 64), F(1, 2)} == set(CHOICES) - {ans}
# variant: 5 flips
t5, b5, g5 = split(5)
assert (len(lists(5)), len(t5), len(b5), len(g5)) == (32, 10, 3, 7) and 5 * 4 // 2 == 10
assert sorted(x.index("HHH") + 1 for x in b5) == [1, 2, 3]
said("variant-answer", 0, w(32)); said("variant-answer", 1, w(20), w(len(t5)) + " lists")
said("variant-answer", 3, f"{w(10)} minus {w(3)} leaves {w(len(g5))}"); said("variant-answer", 4, fr(F(len(g5), 32)))
print("OK", ans, F(7, 32), bad)
