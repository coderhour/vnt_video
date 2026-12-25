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


choices, ci = [1, 2, 3, 4, 5], 1
def most(a, n): return max(b for b in range(1, a + 1) if a % b == 0 and n % b == 0)
S = [n for n in range(51, 100) if most(72, n) == 18]
assert S == [54, 90] and len(S) == choices[ci]
said("two values! choice b")
M = [n for n in range(51, 100) if n % 18 == 0]
assert M == [54, 72, 90]; said(f"{w(M[0])}, {w(M[1])} and {w(M[2])}")
assert 18 * 2 == 36 < 50 and 18 * 6 == 108 > 100
big = [b for b in range(72, 18, -1) if 72 % b == 0]
assert big == [72, 36, 24] == [72 // 1, 72 // 2, 72 // 3] and 72 // 4 == 18
said(f"{w(big[0])}, {w(big[1])} and {w(big[2])}")
assert all(72 % b == 0 for b in big[:1]) and most(72, 72) == 72
assert all(n % b for n in S for b in big)
# solution 2: 4 apples per bag, k oranges
assert 72 // 18 == 4
K = [k for k in range(1, 10) if 50 < 18 * k < 100]
assert K == [3, 4, 5]
ok = [k for k in K if most(4, k) == 1]
assert ok == [3, 5] and [18 * k for k in ok] == S
# recap rule, over a wide range
assert all((most(72, 18 * k) == 18) == (most(4, k) == 1) for k in range(1, 200))
# traps
assert len(M) == 3                                                   # C
A = [n for n in range(1, 100) if n % 18 == 0]
assert A == [18, 36, 54, 72, 90] and len(A) == 5                     # E
assert len([n for n in A if n != 72]) == 4 and [n for n in A if n <= 50] == [18, 36]   # D
assert S[:1] == [54]                                                 # A
# variant: 75 apples, most bags 15, 100 < n < 200
V = [n for n in range(101, 200) if most(75, n) == 15]
VK = [k for k in range(1, 20) if 100 < 15 * k < 200]
assert 75 // 15 == 5 and VK == list(range(7, 14)) and len(VK) == 7 and [k for k in VK if k % 5 == 0] == [10]
assert V == [15 * k for k in VK if k != 10] == [105, 120, 135, 165, 180, 195] and len(V) == 6
assert 15 * 6 == 90 and 15 * 14 == 210
said(w(len(V)) + " values of n")
# script check: k values come from the list of multiples, and are the spoken ones
assert [n // 18 for n in M] == K; said(f"k is {w(K[0])}, {w(K[1])} or {w(K[2])}")
said(f"k goes from {w(VK[0])} to {w(VK[-1])}. that's {w(len(VK))} numbers")
print("ok", len(S), len(V))
