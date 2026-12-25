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


choices, ci = [30, 52, 70, 80, 100], 2
up = lambda X: next(n for n in count(1) if cube(X * n))
down = lambda X: next(m for m in range(1, X + 1) if X % m == 0 and cube(X // m))
X = 1350
n, m = up(X), down(X)
assert (n, m, n + m) == (20, 50, 70) and n + m == choices[ci]
said("seventy. that's choice c")
assert fac(X) == {2: 1, 3: 3, 5: 2} and 27 * 50 == X and fac(50) == {2: 1, 5: 2}
assert 2 * 2 * 5 == n and 2 * 5 * 5 == m and X * n == 27000 == 30**3 and X // m == 27 == 3**3
said(f"{w(n)} plus {w(m)} is")
# solution 2
assert [k for k in range(1, 61) if k**3 % X == 0] == [30, 60]
assert 12**3 > X > 11**3
walk = [k for k in range(11, 0, -1) if X % k**3 == 0]
assert walk[0] == 3 and walk == [3, 1]
# traps
assert 2 + m == 52 and fac(X * 2) == {2: 2, 3: 3, 5: 2} and not cube(X * 2)
assert n + 10 == 30 and fac(X // 10) == {3: 3, 5: 1}          # took out the 2 and one 5
assert 50 + m == 100 and fac(X * 50) == {2: 2, 3: 3, 5: 4} and not cube(X * 50)
assert 30 + m == 80
# variant
a, b = up(48), down(48)
assert (a, b, a + b) == (36, 6, 42) and fac(48) == {2: 4, 3: 1} and a == 4 * 9 and 48 // b == 8 == 2**3
assert fac(48 * a) == {2: 6, 3: 3}
said(f"{w(a)} plus {w(b)} is"); said(w(a + b) + ".")
# script check: spoken trap values give the choices
assert 2 + m == choices[1] and n + 2 * 5 == choices[0] and 50 + m == choices[4] and 30 + m == choices[3]
said("just one two, so n is two"); said("only one five, so m is ten")
assert {2, 3, 5} == set(fac(X)) and 2 * 3 * 5 == 30
print("ok", n + m, a + b)
