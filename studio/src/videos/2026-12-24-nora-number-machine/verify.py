"""Verify amc_practice_amc8_arithmetic_template:c1-960 (Nora's machine): brute force plus every spoken number."""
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


CHOICES, CORRECT = [1, 2, 3, 4, 5], 2


def step(n, add): return n // 2 if n % 2 == 0 else n + add


def path(n, add, k):
    p = [n]
    for _ in range(k): p.append(step(p[-1], add))
    return p


def rows(end, add, k, lo=1):
    """rows[j] = every start (>= lo) that reaches `end` after j steps; forward brute force."""
    top = abs(end) * 2 ** k + 200
    return [[n for n in range(top, lo - 1, -1) if path(n, add, j)[-1] == end] for j in range(k + 1)]


R = rows(4, 5, 4)
assert R[1:4] == [[8], [16, 3], [32, 11, 6]], R
assert len(R[3]) == CHOICES[CORRECT] == 3
# test start in "asked"
assert path(7, 5, 3) == [7, 12, 6, 3]
said("asked", "seven is odd, so add five: twelve. halve it: six. halve again: three.")
# solution 1
said("sol1-rows", "five less is " + w(4 - 5))
said("sol1-rows", f"eight came from {w(16)}, or from eight minus five, {w(3)}")
said("sol1-rows", f"sixteen came from {w(32)}, or from sixteen minus five, {w(11)}")
said("sol1-rows", "three came from six")
said("sol1-count", lst(R[3], " or "))
for n in R[3]: said("sol1-count", ", ".join(map(w, path(n, 5, 3))))
# solution 2: orders of moves
kinds = {n: "".join("H" if x % 2 == 0 else "A" for x in path(n, 5, 3)[:3]) for n in R[3]}
assert [kinds[n] for n in (32, 11, 6)] == ["HHH", "AHH", "HAH"], kinds       # same order as spoken
assert all((o + 5) % 2 == 0 for o in range(1, 999, 2))                      # after an add: even, so a halve
import itertools
ok = ["".join(p) for p in itertools.product("HA", repeat=3) if "AA" not in "".join(p) and p[-1] == "H"]
assert sorted(ok) == ["AHH", "HAH", "HHH"]
said("sol2", lst([32, 11, 6]))
# traps: 1 = one step back, 2 = two back, 5 = four back, 4 = two ways back for both 16 and 3 (keeps -2)
assert len(R[1]) == 1 and len(R[2]) == 2 and len(R[4]) == 5
said("traps", lst(R[2])); said("traps", lst(R[4]))
assert len({m for n in R[2] for m in (2 * n, n - 5)}) == 4 and 3 - 5 == -2
said("traps", "three minus five is " + w(-2))
# variant: add 7, output 10, three steps
V = rows(10, 7, 3)
assert V[1:] == [[20, 3], [40, 13, 6], [80, 33, 26, 12]] and len(V[3]) == 4, V
said("variant-answer", "twenty, or ten minus seven, three"); said("variant-answer", "twenty came from forty or thirteen. three came only from six")
said("variant-answer", "forty came from eighty or thirty-three"); said("variant-answer", "thirteen came only from twenty-six"); said("variant-answer", "six came only from twelve")
assert step(6, 7) == 3 and (13 - 7) % 2 == 0
said("variant-answer", "four starting numbers")
print("answer", len(R[3]), "variant", len(V[3]))
