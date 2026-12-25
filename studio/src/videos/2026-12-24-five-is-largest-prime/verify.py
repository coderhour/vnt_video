import json, os
from fractions import Fraction as F
from math import gcd, isqrt
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]).lower()
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
def lst(xs, last="and "):
    w = [W(x) for x in xs]
    return w[0] if len(w) == 1 else f"{w[0]} and {w[1]}" if len(w) == 2 else ", ".join(w[:-1]) + ", " + last + w[-1]
def said(s):
    """the words the narration speaks, built from computed data"""
    assert s.lower() in TEXT, "not spoken: " + s

# Numbers 2..100 whose largest prime factor is 5. Choices 10, 12, 14, 15, 20; correct_index 2.
CH, IDX = [10, 12, 14, 15, 20], 2
def pf(n):
    r, p = [], 2
    while n > 1:
        while n % p == 0: r.append(p); n //= p
        p += 1
    return r
win = [n for n in range(2, 101) if max(pf(n)) == 5]
assert len(win) == CH[IDX] == 14
assert pf(60) == [2, 2, 3, 5] and 60 in win and pf(35) == [5, 7] and 35 not in win
P = range(1, 21); assert [5 * m for m in P] == [n for n in range(2, 101) if n % 5 == 0]
bad = [m for m in P if any(p > 5 for p in pf(m))]; primes = [m for m in range(6, 21) if pf(m) == [m]]
said("The primes from six to twenty are " + lst(primes)); assert len(primes) == 5
assert sorted(primes + [2 * 7]) == bad and len(bad) == 6 and 5 * 2 * 7 == 70 and 3 * 7 == 21 and 2 * 11 == 22
# solution 2
g = [m for m in P if m not in bad]
A = [m for m in g if m % 3 and m % 5]; B = [m for m in g if m % 5 and pf(m).count(3) == 1]; C = [m for m in g if m % 5 and pf(m).count(3) == 2]; E = [m for m in g if m % 5 == 0]
said("Only twos: " + lst(A, "")); said("no fives: " + lst(B, "")); said("no fives: " + lst(C)); said("with a five: " + lst(E))
assert [len(x) for x in (A, B, C, E)] == [5, 3, 2, 4] and sorted(A + B + C + E) == g and 3 ** 3 == 27 and 12 * 2 == 24
# traps
two5 = [n for n in win if n % 25 == 0]; said(lst(two5) + " have two fives"); assert all(pf(n).count(5) == 2 for n in two5)
assert len(win) - len(two5) == CH[0]
only5 = [n for n in win if set(pf(n)) == {5}]; assert only5 == [5, 25] and len(win) - 2 == CH[1]
assert 20 - len(primes) == CH[3] and len(P) == CH[4]
assert len(bad) < 10 and sum(max(pf(m), default=1) > 5 for m in range(1, 1001)) > 900  # "huge range: most partners get crossed out"
# variant: largest prime 7
v = [n for n in range(2, 101) if max(pf(n)) == 7]
assert len(v) == 12 and 7 * 14 == 98 and 7 * 15 > 100 and [m for m in range(1, 15) if max(pf(m), default=1) > 7] == [11, 13]
print("ok: 14 (C); variant 12")
