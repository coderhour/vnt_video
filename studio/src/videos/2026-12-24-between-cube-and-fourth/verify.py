"""Verify amc8_arithmetic c1-200: positive n with n^3 < 2^n < n^4. correct_index 1 (6)."""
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


from fractions import Fraction as F
CH = [5, 6, 7, 8, 9]; CI = 1
def H(a, b): return [n for n in range(1, 2000) if n ** a < 2 ** n < n ** b]
h = H(3, 4)
assert h == list(range(10, 16)) and len(h) == 6 == CH[CI]
said("question", ws(CH, "or"))
assert 3 ** 3 == 27 and 2 ** 3 == 8 and 2 ** 1 == 2 > 1 ** 4
below = [n for n in range(1, 2000) if 2 ** n < n ** 3]
assert below == list(range(2, 10)) and all(2 ** n != n ** 3 for n in range(1, 2000))
said("sol1-cube", f"From {w(below[0])} to {w(below[-1])}", f"{w(5**3)} against {w(2**5)}", f"{w(9**3)} against {w(2**9)}", f"the cube is {w(10**3)}", f"two to the tenth is {w(2**10)}")
# one step up from n >= 10 (cube) or n >= 16 (fourth): growth below a third; doubling wins for ever
assert all(F(n + 1, n) ** 3 < F(4, 3) for n in range(10, 2000)) and all(F(n + 1, n) ** 4 < F(4, 3) for n in range(16, 2000))
said("sol1-fourth", f"fourth power is {w(10**4)}", ws([11, 12, 13, 14]), f"{w(15**4)} against {w(2**15)}", f"both are {w(2**16)}", f"n is {ws(h, 'or')}", "Six numbers! Choice B")
assert 2 ** 16 == 16 ** 4 and 16 == 2 ** 4
# sol2: one step back
assert all(2 ** n > n ** 3 for n in range(10, 2000))  # after ten it stays in front of the cube
assert all(1 - F(n - 1, n) ** 4 < F(1, 3) for n in range(11, 17)) and 1 - F(9, 10) ** 3 < F(1, 3)
said("sol2", f"{w(2**10)} to {w(10**3)}")
assert not any(n ** 3 < 2 ** n < n ** 4 for n in range(1, 9))
# traps
assert 15 - 10 == CH[0] and len(h + [16]) == CH[2] and len(below) == CH[3] and len(range(1, 10)) == CH[4]
assert not set(range(1, 10)) & set(h)
# variant n^2 < 2^n < n^3
v = H(2, 3); assert v == [5, 6, 7, 8, 9]
assert [(n * n, 2 ** n) for n in (2, 3, 4, 5)] == [(4, 4), (9, 8), (16, 16), (25, 32)]
assert all(F(n + 1, n) ** 2 < F(3, 2) for n in range(5, 2000))
said("variant-answer", "from two to nine", f"n can be {ws(v, 'or')}", "Five numbers")
print("ok: 6 (B), variant 5")
