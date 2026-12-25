"""Verify amc8_number_theory c1-681: n in 1..100 whose digit sum is a perfect square. correct_index 2 (21)."""
import json, os
_n = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in _n["scenes"]}
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    if n < 20: return U[n]
    if n < 100: return TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def ws(ns, last="and"):
    ns = [w(n) for n in ns]
    return ns[0] if len(ns) == 1 else f" {last} ".join(ns) if len(ns) == 2 else ", ".join(ns[:-1]) + f", {last} " + ns[-1]


def said(scene, *frags):
    """every fragment, built from computed numbers, is spoken in this scene"""
    t = " ".join(LINES[scene]).lower()
    for f in frags:
        assert f.lower() in t, (scene, f)


CH = [18, 20, 21, 22, 24]; CI = 2
ds = lambda n: sum(map(int, str(n)))
SQ = [k * k for k in range(1, 11)]
by = {s: [n for n in range(1, 101) if ds(n) == s] for s in range(1, 26)}
fit = [s for s in SQ if by.get(s)]
assert fit == [1, 4, 9, 16] and max(ds(n) for n in range(1, 101)) == 18 == ds(99)
c = [len(by[s]) for s in fit]
assert c == [3, 5, 10, 3] and sum(c) == 21 == CH[CI]
said("question", ws(CH, "or"))
assert ds(35) == 8
said("sol1-sums", f"fit are {ws(fit)}", "twenty-five, is too big")
said("sol1-list", f"Digit sum one: {ws(by[1])}", f"Digit sum four: {ws(by[4])}", f"{ws(by[9][:3])}".replace("and ", "") + f", and on up to {w(by[9][-1])}",
     ws(by[16]), "Three plus five plus ten plus three", "Twenty-one numbers! Choice C")
assert [n // 10 for n in by[9]] == list(range(10)) and min(int(d) for n in by[16] for d in str(n)) == 7
# sol2: 10 x 10 grid
g = {s: [(t, s - t) for t in range(10) if 0 <= s - t <= 9] for s in range(19)}
assert all(len(g[s]) == s + 1 for s in range(10)) and all(len(g[s]) == 19 - s for s in range(10, 19))
assert [len(g[s]) for s in fit] == [2, 5, 10, 3] and 2 + 5 + 10 + 3 == 20 and ds(100) == 1
assert [10 * t + o for t, o in g[16]] == by[16]
said("sol2", f"keeps three boxes: {', '.join(map(w, by[16]))}")
# traps
assert 21 - len(by[16]) == CH[0] and 21 - 1 == CH[1] and len([n for n in range(0, 101) if ds(n) in [0] + SQ]) == CH[3] and 21 + len(by[16]) == CH[4]
said("traps", f"digit sum sixteen: {ws(by[16])}")
# variant
v = [s for s in range(1, 19) if s % 5 == 0]
assert v == [5, 10, 15] and [len(by[s]) for s in v] == [6, 9, 4] and sum(len(by[s]) for s in v) == 19
assert [n // 10 for n in by[10]] == list(range(1, 10))
said("variant-answer", f"fit are {ws(v)}", f"Digit sum five: {ws(by[5])}", f"Digit sum ten: {w(by[10][0])}, {w(by[10][1])}, and on up to {w(by[10][-1])}", f"Digit sum fifteen: {ws(by[15])}", "Six plus nine plus four", "Nineteen numbers")
print("ok: 21 (C), variant 19")
