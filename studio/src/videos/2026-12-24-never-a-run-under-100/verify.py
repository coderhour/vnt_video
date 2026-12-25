"""c1-911: positive integers < 100 that are not a sum of 2+ consecutive positive integers"""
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

CHOICES = [5, 6, 7, 8, 9]
fails = [n for n in range(1, 100) if not runs(n)]
assert len(fails) == 7 == CHOICES[2] and fails == [2 ** k for k in range(7)]
said("Still dark: " + seq(fails))
# solution 1: board, new cells per run length
R99 = {n: runs(n) for n in range(1, 100)}
lit, new = set(), {}
for k in range(2, 14):
    cells = {n for n in R99 if k in R99[n]}
    new[k] = sorted(cells - lit); lit |= cells
    if k == 2: assert cells == set(range(3, 100, 2))
    if k == 3: assert cells == set(range(6, 100, 3))
    if k == 4:
        assert cells == set(range(10, 99, 4)) and max(cells) == 98
        assert set(R99) - lit == {1, 2} | {n for n in range(4, 100, 4) if n % 3}
assert set(R99) - lit == set(fails) and sum(range(1, 15)) == 105 and sum(range(1, 14)) == 91
for k in (5, 7, 8):
    said("Runs of %s start at %s and go up by %s. New ones: %s" % (w(k), w(k * (k + 1) // 2), w(k), seq(new[k])))
said("Runs of eleven start at %s and go up by eleven. Only %s is new" % (w(66), w(new[11][0])))
for k in (5, 7, 8, 11):
    assert {n for n in R99 if k in R99[n]} == set(range(k * (k + 1) // 2, 100, k))
assert len(new[11]) == 1 and [k for k in range(5, 14) if new[k]] == [5, 7, 8, 11]
print("new cells:", new)
# solution 2: blocks and the odd factor
assert 4 + 5 + 6 == 3 * 5 == 15 and 2 + 5 == 3 + 4 == 7
for n in R99:
    assert bool(R99[n]) == (odd_part(n) > 1)
    for k, (a, b) in R99[n].items():
        f = k if k % 2 else a + b
        assert f % 2 and f > 1 and n % f == 0
    for m in odds(n)[1:]:                       # build a run from odd factor m, as spoken
        q = n // m
        run = range(q - m // 2, q + m // 2 + 1) if q > m // 2 else range(m // 2 + 1 - q, m // 2 + q + 1)
        assert run[0] >= 1 and len(run) > 1 and sum(run) == n
assert 5 + 6 + 7 == 18 == 3 * 6 and 44 == 4 * 11 and 4 - 11 // 2 < 1
assert sum(range(2, 10)) == 44 and {2 + 9, 3 + 8, 4 + 7, 5 + 6} == {11}
# traps, done as spoken
assert len(set(fails) - {1, 2}) == CHOICES[0] and len(set(fails) - {1}) == CHOICES[1] and sum((1, 2)) == 3
assert 2 * fails[-1] == 128 > 100 and len(fails + [128]) == CHOICES[3]
assert len(fails) + 2 == CHOICES[4] and all(odd_part(n) > 1 for n in R99 if n not in fails)
# variant < 1000 (a run of k: 2n = k(2a+k-1))
hit = {k * a + k * (k - 1) // 2 for k in range(2, 45) for a in range(1, 500)}
assert sum(range(1, 46)) > 999
v = [n for n in range(1, 1000) if n not in hit]
assert len(v) == 10 and len([n for n in v if n < 100]) == 7
more = [n for n in v if n > 100]
said(", ".join(map(w, more))); assert len(more) == 3 and 2 * more[-1] > 1000 and more[0] == 2 * 64
assert runs(13)
print("answer 7 (C):", fails, "variant 10:", v)
