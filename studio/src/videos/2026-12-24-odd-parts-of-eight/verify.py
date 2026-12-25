"""c1-826: ordered sums of odd positive integers with total 8"""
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


from collections import Counter


def sums(n):
    if n == 0: return [()]
    return [s + (k,) for k in range(1, n + 1, 2) for s in sums(n - k)]


CHOICES = [8, 13, 16, 21, 34]
S = {n: sums(n) for n in range(1, 12)}
c = {n: len(S[n]) for n in S}
# independent check of 8: all tuples of odd numbers
assert sum(sum(t) == 8 for k in range(1, 9) for t in product((1, 3, 5, 7), repeat=k)) == c[8] == 21 == CHOICES[3]
print(c)
# solution 1
assert (c[1], c[2], c[3], c[4]) == (1, 1, 2, 3)
assert S[2] == [(1, 1)] and set(S[3]) == {(3,), (1, 1, 1)} and set(S[4]) == {(1, 3), (3, 1), (1, 1, 1, 1)}
for n in range(3, 12):
    assert c[n] == c[n - 1] + c[n - 2]
    assert sorted(s[:-1] for s in S[n] if s[-1] == 1) == sorted(S[n - 1])               # take the 1 off: exact match
    assert sorted(s[:-1] + (s[-1] - 2,) for s in S[n] if s[-1] >= 3) == sorted(S[n - 2])  # shrink by 2: exact match
said("%s plus %s is %s. For six, %s plus %s is %s" % tuple(map(w, (c[3], c[4], c[5], c[4], c[5], c[6]))),
     "For seven, %s plus %s is %s" % (w(c[5]), w(c[6]), w(c[7])), "for eight, %s plus %s makes" % (w(c[6]), w(c[7])))
# solution 2: by how many numbers
by = Counter(len(s) for s in S[8])
assert by == {8: 1, 6: 6, 4: 10, 2: 4}
four = Counter(sum(x > 1 for x in s) for s in S[8] if len(s) == 4)
said("Both twos on the same number: " + w(four[1]) + " ways", "three plus two plus one pairs. " + w(four[2]) + " more ways, so " + w(by[4]))
assert four[2] == 3 + 2 + 1 and by[4] == 10 and four == {1: 4, 2: 6}          # both twos on one number / on two different numbers
assert sorted(s for s in S[8] if len(s) == 2) == [(1, 7), (3, 5), (5, 3), (7, 1)]
said("One way", " plus ".join(w(by[k]) for k in (8, 6, 4, 2)))
# traps, done as spoken
assert (c[6], c[7], c[9]) == (CHOICES[0], CHOICES[1], CHOICES[4]) and by[4] + by[6] == CHOICES[2]
# variant 11
assert c[11] == 89 and (11,) in S[11]
said("for nine, %s plus %s is %s" % (w(c[7]), w(c[8]), w(c[9])), "for ten, %s plus %s is %s" % (w(c[8]), w(c[9]), w(c[10])), "for eleven, %s plus %s makes" % (w(c[9]), w(c[10])))
print("answer 21 (D), variant 89")
