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


from math import factorial
choices, ci = [30, 31, 34, 35, 39], 2
def z(n):
    s = str(factorial(n)); return len(s) - len(s.rstrip("0"))
Z = {n: z(n) for n in range(1, 101)}
S = [n for n in Z if Z[n] == 7]
assert S == [30, 31, 32, 33, 34] and max(S) == choices[ci]
said("thirty-four. that's choice c")
assert all(Z[n] <= Z[n + 1] for n in range(1, 100))                         # never drops
assert all(n % 5 == 0 for n in range(2, 101) if Z[n] != Z[n - 1])           # changes only at multiples of 5
assert all(n // 2 >= z(n) for n in range(1, 101))                           # twos are plenty
assert factorial(5) == 120 and Z[5] == 1
fives = lambda k: fac(k).get(5, 0)
assert [k for k in range(1, 25) if fives(k)] == [5, 10, 15, 20] and sum(map(fives, range(1, 21))) == 4
assert fives(25) == 2 and sum(map(fives, range(1, 26))) == 6 and Z[29] == 6 and Z[30] == 7 and Z[35] == 8
# solution 2: multiples of 5 plus the extra from 25, largest choice first
for n, mult, tot in ((39, 7, 8), (35, 7, 8), (34, 6, 7)):
    assert n // 5 == mult and n // 25 == 1 and mult + 1 == tot == Z[n]
# traps
assert min(S) == 30 and Z[31] == 7 and min(n for n in Z if Z[n] == 8) == 35
assert max(n for n in range(1, 101) if n // 5 == 7) == 39                   # forgot 25's extra five
# variant
V = [n for n in Z if Z[n] == 13]
assert V == [55, 56, 57, 58, 59] and 50 // 5 == 10 and Z[50] == 12 and Z[60] == 14
said("the largest n is… " + w(max(V)) + ".")
# script check: the spoken steps of the variant and trap B
said("fifty-five brings one more"); assert Z[55] == 13 and Z[54] == 12
said(f"the next multiple of five is sixty, and it makes {w(Z[60])}")
said(", ".join(map(w, S[2:4])) + " and " + w(S[4]))
print("ok", max(S), max(V))
