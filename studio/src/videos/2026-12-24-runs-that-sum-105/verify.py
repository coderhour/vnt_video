"""c1-872: ways to write 105 as a sum of 2+ consecutive positive integers"""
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

assert 10 - 3 + 1 == 8 and 8 // 2 == 4
CHOICES = [3, 5, 6, 7, 8]
r = runs(105)
assert len(r) == 7 == CHOICES[3]
print(r)
# solution 1
assert 3 * 5 * 7 == 105 and len(divs(105)) == 8 and divs(105) == odds(105)
said("its divisors are " + seq(divs(105)), "That's " + w(len(divs(105))))
# solution 2: smallest run 1..k, share the leftover
tri = lambda k: k * (k + 1) // 2
assert tri(14) == 105 < tri(15)
works = [k for k in range(2, 15) if (105 - tri(k)) % k == 0]
assert works == sorted(r) and len(works) == 7
assert all(r[k][0] == 1 + (105 - tri(k)) // k for k in works)
said(seq(works) + " work", "All the other lengths leave a remainder")
assert [k for k in range(2, 15) if (105 - tri(k)) % k] == [4, 8, 9, 11, 12, 13]
assert tri(3) == 6 and 105 - 6 == 99 and 99 // 3 == 33 and r[3] == (34, 36)
assert tri(4) == 10 and 105 - 10 == 95 and 95 % 4
# traps, done as spoken
odd_len = [k for k in works if k % 2]
assert len(odd_len) == CHOICES[0]; said("odd lengths: " + seq(odd_len)); assert r[2] == (52, 53)
assert len([k for k in works if k <= 7]) == CHOICES[1]
said("You'd miss " + seq([k for k in works if k > 7]))
assert max(works) == 14 and r[14] == (1, 14) and len(works) - 1 == CHOICES[2]
assert len(odds(105)) == CHOICES[4]
# variant 126
assert 126 == 2 * 63 and len(runs(126)) == 5
said("divisors of sixty-three are " + seq(divs(63)) + ". That's " + w(len(divs(63))))
assert len(divs(63)) - 1 == 5 and all(d % 2 for d in divs(63))
print("answer 7 (D), variant 5:", runs(126))
