"""Checks amc_practice_amc8_mock_test_template:c1-017: answer, variant and every number the narration states."""
import json, math, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
norm = lambda t: " ".join(re.sub(r"[^a-z0-9' ]", " ", re.sub(r"<[^>]+>", " ", t).replace("-", " ").lower()).split())
TEXT = " | ".join(norm(t) for s in json.load(open(HERE + "/narration.json"))["scenes"] for t in s["lines"])
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    if isinstance(n, str): return n
    if isinstance(n, (list, tuple)): return " ".join(map(W, n))
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    if n < 1000: return ONES[n // 100] + " hundred" + ("" if n % 100 == 0 else " " + W(n % 100))
    return W(n // 1000) + " thousand" + ("" if n % 1000 == 0 else " " + W(n % 1000))
def said(t, *nums):
    """The phrase, each {} filled by a COMPUTED number (or list) in words, is really in one narration line."""
    p = norm(t.format(*map(W, nums))); assert p in TEXT, p
def AND(l): return [*l[:-1], "and", l[-1]]
def OR(l): return [*l[:-1], "or", l[-1]]
def bank(o):
    if isinstance(o, dict):
        if o.get("id") == "c1-017" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = bank(v)
            if r: return r
q = bank(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json")))
CI = q["correct_index"]

from fractions import Fraction as F
clock = lambda c: int(c.split(":")[0]) * 60 + int(c.split(":")[1][:2])
CH = [clock(c) for c in q["choices"]]          # minutes after noon
def times(a, b, k):
    """All minutes t (steps of 1/2 min) with slow candle (b h) exactly k times the fast one (a h), both still lit; plus the exact root."""
    T = [F(m, 2) for m in range(0, 2 * 60 * a) if 1 - F(m, 120 * b) == k * (1 - F(m, 120 * a))]
    r = F(k - 1) / (F(k, a) - F(1, b)) * 60; assert T == [r]; return r
t = times(4, 6, 2); assert t == CH[CI] == 180 and CI == 3
one = lambda h, H=12, r=3: H - r * h
first = {h: 12 - 3 * h for h in range(5)}; second = {h: 12 - 2 * h for h in range(5)}
assert first[4] == 0 and 12 - 2 * 6 == 0 and 12 % 4 == 12 % 6 == 0
said("the first has {} parts left, and the second has {}", first[1], second[1]); said("it's {} and {}. The gap grows, but {} isn't twice {}", first[2], second[2], second[2], first[2])
said("it's {} and {}. Six is twice three", first[3], second[3]); assert second[3] == 2 * first[3] and [h for h in range(4) if second[h] == 2 * first[h]] == [3]
assert all(12 - 2 * F(x, 7) == 2 * (12 - 3 * F(x, 7)) if x == 21 else 2 * (12 - 3 * F(x, 7)) == 24 - 6 * F(x, 7) for x in range(29)); said("becomes {} minus six t", 24); said("Four t is twelve, so t is three")
# traps
assert first[2] * 2 == 12 and CH[1] == 120; said("{} parts against {}", second[2], first[2])
assert CH[4] == 240 and first[4] == 0 and second[4] == 4; said("The second has {} parts", second[4])
assert F(12, 3 + 2) * 60 == CH[2] == 2 * 60 + 24; said("{} parts an hour", 5); said("two hours and twenty-four minutes")
assert CH[0] == 60 and second[1] == 10 and 2 * first[1] == 18
# variant: 5 h and 10 h, three times, lit at 6 p.m.
v = times(5, 10, 3); assert v == 240 and 6 + v / 60 == 10
said("it's {} parts, and {}. Not three times yet", 10 - 2 * 3, 10 - 3); said("it's {} parts, and {}. Six is three times two", 10 - 2 * 4, 10 - 4); said("Ten o'clock")
print("ok", t, v)
