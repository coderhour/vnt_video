"""c1-919: numbers 30..40 that are a sum of 2+ consecutive positive integers in exactly one way"""
import json, os
from itertools import product
TEXT = " ".join(l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"])
SMALL = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """n in spoken words"""
    if n < 20: return SMALL[n]
    if n < 100: return TENS[n // 10] + ("-" + SMALL[n % 10] if n % 10 else "")
    if n < 1000: return SMALL[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def seq(ns, last=" and "):
    """a derived list, as spoken"""
    ns = [w(n) for n in ns]
    return ", ".join(ns[:-1]) + last + ns[-1]


def said(*parts):
    for p in parts:
        assert p.lower() in TEXT.lower(), "not spoken: " + p


def runs(n):
    """{length: (first, last)} of every run of 2+ consecutive positive integers with sum n (brute force)"""
    out = {}
    for a in range(1, n):
        s, k = 0, 0
        while s < n:
            s += a + k; k += 1
        if s == n and k > 1:
            assert k not in out
            out[k] = (a, a + k - 1)
    return out


def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def odds(n): return [d for d in divs(n) if d % 2]
def prime(n): return len(divs(n)) == 2
def odd_part(n):
    while n % 2 == 0: n //= 2
    return n


for n in range(1, 401):
    assert len(runs(n)) == len(odds(n)) - 1 and odds(n) == odds(odd_part(n))
    for k, (a, b) in runs(n).items():
        assert k * (a + b) == 2 * n and (k + a + b) % 2 == 1 and a + b >= k + 1 and a + b == 2 * a + k - 1
    # converse: every odd x even split of 2n, smaller side = count, builds a run (count 1 = n alone)
    built = {}
    for d in divs(2 * n):
        e = 2 * n // d
        if d < e and (d + e) % 2:
            assert (e - d + 1) % 2 == 0 and (e - d + 1) // 2 >= 1
            built[d] = ((e - d + 1) // 2, (e - d + 1) // 2 + d - 1)
    assert built.pop(1) == (n, n) and built == runs(n)

# worked example 15
assert runs(15) == {2: (7, 8), 3: (4, 6), 5: (1, 5)} and len(runs(30)) == 3
assert {x + y for x, y in zip([4, 5, 6], [6, 5, 4])} == {10} and 3 * 10 == 2 * 15
assert [(d, 30 // d) for d in divs(30) if d < 30 // d] == [(1, 30), (2, 15), (3, 10), (5, 6)]

# "the gap between the sides, plus one, is even; half of it is the first number", on the spoken splits of 30
said("the gap between the sides, plus one, is even. Half of it is the first number")
assert {d: ((e - d + 1) // 2, (e - d + 1) % 2) for d, e in [(2, 15), (3, 10), (5, 6)]} == {k: (a, 0) for k, (a, b) in runs(15).items()}

CHOICES = [3, 4, 5, 6, 11]
N = range(30, 41)
one = [n for n in N if len(runs(n)) == 1]
assert len(one) == 5 == CHOICES[2]
said("exactly one mark: " + seq(one))
# solution 1: the board, by run length
by = {k: [n for n in N if k in runs(n)] for k in range(2, 41)}
assert all(not by[k] for k in range(9, 41)) and sum(range(1, 10)) == 45
said("So " + seq(by[2]) + " each get a mark", "Nine through eleven makes thirty, then " + seq(by[3][1:]), "makes thirty, then " + seq(by[4][1:]), "makes thirty, then " + seq(by[5][1:]))
assert by[3][0] == 30 and runs(30)[3] == (9, 11)
assert by[4][0] == by[5][0] == 30 and by[6] == [33, 39] and by[7] == [35] and by[8] == [36]
assert runs(31)[2] == (15, 16) and runs(30)[4] == (6, 9) and runs(30)[5] == (4, 8)
assert runs(33)[6] == (3, 8) and runs(35)[7] == (2, 8) and runs(36)[8] == (1, 8)
assert runs(42)[7] == (3, 9) and runs(44)[8] == (2, 9)
print({n: sorted(runs(n)) for n in N})
# solution 2: odd part is an odd prime
for n in range(1, 401): assert (len(runs(n)) == 1) == (odd_part(n) > 1 and prime(odd_part(n)))
assert [n for n in N if prime(n)] == [31, 37] and odd_part(34) == 17 and odd_part(38) == 19 and odd_part(40) == 5 and odd_part(32) == 1 and not runs(32)
rest = [odd_part(n) for n in N if n not in one and n != 32]
said("The rest leave " + seq(rest)); assert not any(prime(x) for x in rest)
# traps, done as spoken
assert len([n for n in one if not prime(n)]) == CHOICES[0]
once = [n for n in N if prime(n if n % 2 else n // 2)]
assert len(once) == CHOICES[1] and set(one) - set(once) == {40}
assert len(one + [32]) == CHOICES[3] and len(N) == CHOICES[4] and len(N) - len(one) == 6
# variant 20..29
v = [n for n in range(20, 30) if len(runs(n)) == 1]
assert v == [20, 22, 23, 24, 26, 28, 29] and len(v) == 7
assert [odd_part(n) for n in (20, 22, 24, 26, 28)] == [5, 11, 3, 13, 7]
said(seq([n for n in range(20, 30) if n not in v]) + " are odd but not prime")
print("answer 5 (C):", one, "variant 7:", v)
