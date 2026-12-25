"""AAA + BBB = 1CC0: how many ordered pairs (A, B)?"""
import json, os, itertools
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
N = json.load(open(HERE + "/narration.json"))
SC = {s["id"]: s["lines"] for s in N["scenes"]}
def bank(b, q):
    j = json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_{b}_template.json"))
    x = next(x for x in (j if isinstance(j, list) else j["questions"]) if x["id"] == q)
    return [c.strip("\\()") for c in x["choices"]], x["correct_index"]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def says(scene, i, *parts):
    "the derived numbers / words are spoken in this order in that line"
    t, p = SC[scene][i].lower(), 0
    for x in parts:
        x = w(x) if isinstance(x, int) else x.lower()
        k = t.find(x, p); assert k >= 0, (scene, i, x, t); p = k + len(x)
def solve(last, distinct=True, noC=True):
    return [(a, b, c) for a in range(1, 10) for b in range(1, 10) for c in range(10)
            if 111 * a + 111 * b == 1000 + 110 * c + last and (a != b or not distinct) and (c not in (a, b) or not noC)]
s = solve(0); ch, ci = bank("number_theory", "c1-756"); pairs = [(a, b) for a, b, _ in s]
assert int(ch[ci]) == len(s) == 6 and ci == 1 and {c for *_, c in s} == {1}
says("question", 3, *map(int, ch))
assert [t for t in range(2, 19) if t % 10 == 0] == [10]; says("sol1-ones", 1, 0, 2, 18); says("sol1-ones", 4, 1110)
al = [(a, 10 - a) for a in range(1, 10)]; assert len(al) == 9; says("sol1-pairs", 0, 1, 9, 10, 9)
assert set(al) - set(pairs) == {(1, 9), (9, 1), (5, 5)}
says("sol1-pairs", 3, *[x for p in pairs if p[0] < p[1] for x in p]); says("sol1-pairs", 4, len(pairs))
assert 9 * 111 < 1000 <= 10 * 111 and [111 * t % 10 for t in range(11, 18)] == list(range(1, 8)); says("sol2", 3, 9, 8, 17)
assert sorted(a for a, _ in pairs) == [d for d in range(1, 10) if d not in (1, 9, 5)]
says("sol2", 4, 10, 1110, 11, 17, 1, 7); says("sol2", 5, 1, 0, 1, 5, 9, len(pairs)); assert 10 - 9 == 1
# traps
assert len(solve(0, False, False)) == 9 and len(solve(0, True, False)) == 8 and len(solve(0, False, True)) == 7
assert len([p for p in pairs if set(p) != {4, 6}]) == 4
assert sorted([9, 8, 7, 4, 6]) == sorted(map(int, ch))
for i, n in enumerate((9, 8, 7, 4)): says("traps", i, n)
# variant
v = solve(2); assert len(v) == 4 and {c for *_, c in v} == {3} and {a + b for a, b, _ in v} == {12}
assert [t for t in range(2, 19) if t % 10 == 2] == [2, 12] and 2 * 111 == 222
al = [(a, 12 - a) for a in range(1, 10) if 1 <= 12 - a <= 9]; assert len(al) == 7 and (al[0][0], al[-1][0]) == (3, 9)
assert set(al) - {(a, b) for a, b, _ in v} == {(3, 9), (9, 3), (6, 6)}
says("variant-answer", 1, 12, 111, 1332, 3); says("variant-answer", 4, 7, 3); says("variant-answer", 5, 4)
print("ok", pairs, v)
