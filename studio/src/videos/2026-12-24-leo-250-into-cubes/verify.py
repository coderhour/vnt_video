import json, os, re
from itertools import count

HERE = os.path.dirname(os.path.abspath(__file__))
TEXT = " ".join(l for s in json.load(open(HERE + "/narration.json"))["scenes"] for l in s["lines"]).lower()
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """Number in the narration's words."""
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(s):
    """The phrase, built from computed numbers, is really in the script."""
    assert s.lower() in TEXT, "not in the script: " + s


def fac(x):
    f, p = {}, 2
    while x > 1:
        while x % p == 0:
            f[p] = f.get(p, 0) + 1; x //= p
        p += 1
    return f


def cube(x):
    r = round(x ** (1 / 3))
    return any(k ** 3 == x for k in (r - 1, r, r + 1))


def ndiv(n): return sum(n % d == 0 for d in range(1, n + 1))


choices, ci = [3, 4, 5, 6, 7], 3
S = [n for n in range(1, 1000) if cube(250 * n)]
assert S == [4, 32, 108, 256, 500, 864] and len(S) == choices[ci]
said(w(len(S)) + " values! that's choice d")
assert fac(250) == {2: 1, 5: 3}
# solution 1: the number being cubed is a multiple of ten
assert [k for k in range(1, 71) if k**3 % 250 == 0] == list(range(10, 71, 10))
L = [(k, k**3, k**3 // 250) for k in range(10, 71, 10)]
assert [n for *_, n in L][:6] == S and L[6] == (70, 343000, 1372) and 1000 // 250 == 4
for k, c, n in L:
    said(f"{w(k)} cubed"); said(w(n))
for k, c, n in (L[0], L[1], L[2], L[4]): said(f"{w(k)} cubed is {w(c)}")
# solution 2: n = 4 * cube, cube < 250
C = [k**3 for k in range(1, 20) if k**3 < 250]
assert [4 * c for c in C] == S and 1000 / 4 == 250
said(", ".join(map(w, C[:-1])) + " and " + w(C[-1]) + " fit. next is " + w((len(C) + 1)**3))
# traps: where each short or long list stops
assert S[4] == 500 and S[3] == 256 and S[2] == 108 and S[5] == 864
# variant
V = [n for n in range(1, 1000) if cube(24 * n)]
assert V == [9, 72, 243, 576] and fac(24) == {2: 3, 3: 1} and 9 * 125 == 1125 > 1000 and cube(24 * 1125)
for c, n in zip((1, 8, 27, 64, 125), V + [1125]): said(f"nine times {w(c)} is {w(n)}")
said(w(len(V)) + " values!")
# script check: the short forms name n, not the cube
for k, c, n in (L[3], L[5], L[6]): said(f"for {w(k)} cubed, n is {w(n)}")
# on screen: each cube is m thousands and n = m * 4
assert [(c // 1000, c % 1000, c // 1000 * 4) for _, c, _ in L] == [(m, 0, n) for m, n in zip((1, 8, 27, 64, 125, 216, 343), S + [1372])]
print("ok", len(S), len(V))
