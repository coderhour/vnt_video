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


choices, ci = [72, 144, 324, 432, 648], 1
# main: brute force over every N up to the biggest choice with only 2 and 3 inside, both present
N = [n for n in range(2, 1000) if n % 6 == 0 and set(fac(n)) == {2, 3} and ndiv(n) == 15]
assert N == [144, 324] and N[0] == choices[ci]
said(w(N[0]) + ". that's choice b")
# twelve's divisors and the grid count
D = [d for d in range(1, 13) if 12 % d == 0]
said("twelve has " + w(len(D)) + ": " + ", ".join(map(w, D[:-1])) + " and " + w(D[-1]))
assert fac(12) == {2: 2, 3: 1} and (2 + 1) * (1 + 1) == 6 == len(D)
said("one and twelve, two and six, three and four"); assert [(d, 12 // d) for d in D[:3]] == [(1, 12), (2, 6), (3, 4)]
# factor pairs of 15 and exponents
P = [(a, 15 // a) for a in range(1, 4) if 15 % a == 0]
assert P == [(1, 15), (3, 5)]; said("fifteen is one times fifteen, or three times five")
exps = [3 - 1, 5 - 1]; said(f"the exponents are {w(exps[0])} and {w(exps[1])}")
assert 4 * 81 == 2**2 * 3**4 == 324 and 16 * 9 == 2**4 * 3**2 == 144
# solution 2: odd count of divisors <=> square; roots made of 2s and 3s, both present
assert all((ndiv(n) % 2 == 1) == (round(n**.5)**2 == n) for n in range(1, 700))
roots = [r for r in range(2, 20) if set(fac(r)) == {2, 3}]
assert roots[:2] == [6, 12] and ndiv(36) == 9 and ndiv(144) == 15 and fac(36) == {2: 2, 3: 2}
# traps
T = {c: (fac(c)[2], fac(c)[3], ndiv(c)) for c in choices}
assert T == {72: (3, 2, 12), 144: (4, 2, 15), 324: (2, 4, 15), 432: (4, 3, 20), 648: (3, 4, 20)}
assert 2**(5 - 1) * 3**3 == 432 and 3**(5 - 1) * 2**3 == 648   # took one from the 5, not from the 3
# variant: 10 divisors, primes 2 and 7
V = [n for n in range(14, 5000, 14) if set(fac(n)) == {2, 7} and ndiv(n) == 10]
assert V == [112, 4802] == [2**4 * 7, 2 * 7**4]
said(w(V[0]) + "."); said(w(V[1]))
# recap: bigger exponent on the smaller prime is smaller
assert all(p**a * q**b < p**b * q**a for p in (2, 3, 5) for q in (3, 5, 7, 11) if p < q for b in range(1, 5) for a in range(b + 1, 7))
# script check: walk the squares in order, as solution 2 does; every spoken product is really in the script
assert next(r * r for r in roots if ndiv(r * r) == 15) == N[0]
assert ndiv(12) == 6 and 5 * 4 == ndiv(432) == ndiv(648)
said("five times four is twenty"); said("four times three is only twelve divisors")
print("ok", N[0], V[0])
