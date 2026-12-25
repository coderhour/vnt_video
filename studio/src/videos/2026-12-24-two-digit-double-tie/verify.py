"""Checks amc_practice_amc8_mock_test_template:c2-126: answer, variant and every number the narration states."""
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
        if o.get("id") == "c2-126" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = bank(v)
            if r: return r
q = bank(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json")))
CI = q["correct_index"]
CH = [int(c.strip("\\()")) for c in q["choices"]]

S = lambda n: sum(map(int, str(n))); big = lambda n: sum(d in "56789" for d in str(n)); N = range(10, 100)
tie = [n for n in N if S(n) == S(2 * n)]; assert len(tie) == CH[CI] == 10 and CI == 2
assert all(S(2 * n) == 2 * S(n) - 9 * big(n) for n in range(1, 1000))                 # the carry rule
assert max(2 * d % 10 for d in range(10)) == 8                                          # a carry never starts another
said("Is it {}", OR(CH)); assert (S(23), S(46)) == (5, 10); said("two plus three is five"); said("double is {}", 46)
said("on {}. Its digit sum is {}, with one big digit. {} minus nine is {}", 38, S(38), 2 * S(38), S(76)); assert big(38) == 1 and 2 * S(38) - 9 == S(76)
said("doubles to {}. Seven plus six is {}", 76, S(76))
one = [n for n in N if S(n) == 9]; two = [n for n in N if S(n) == 18]
assert len(one) == 9 and one[:2] == [18, 27] and one[-1] == 90 and all(big(n) == 1 for n in one) and two == [99] and big(99) == 2 and sorted(one + two) == tie
assert max(S(n) for n in N if big(n) == 0) == 8 and min(S(n) for n in N if big(n) == 2) == 10 and not [n for n in N if S(n) == 0]
said("the digits add to nine. {}, and so on, up to {}: {} numbers", one[:2], one[-1], len(one))
m9 = [n for n in N if n % 9 == 0]; assert m9 == tie and (m9[0], m9[-1], len(m9)) == (2 * 9, 11 * 9, 10); assert all((n - S(n)) % 9 == 0 for n in range(1, 2000))
said("from two nines, {}, to eleven nines, {}. That's {} numbers", m9[0], m9[-1], len(m9))
assert all(S(2 * n) == 9 == S(n) for n in m9[:-1]); said("doubles, {} up to {}, do too", 2 * m9[0], 2 * m9[-2]); said("doubles to {}: {} and {}", 198, S(99), S(198))
# traps
assert CH[1] == len([n for n in tie if n != 99]); assert CH[3] == len([n for n in range(1, 100) if S(n) == S(2 * n)]) and S(18) == 9
assert CH[4] == min(tie) and {18, 27} <= set(tie) and CH[0] == 1
# variant
v = [n for n in N if S(2 * n) == S(n) - 3]; o = [n for n in v if big(n) == 1]; t = [n for n in v if big(n) == 2]
assert len(v) == 7 and o + t == sorted(v, key=lambda n: (big(n), n)) and {S(n) for n in o} == {6} and {S(n) for n in t} == {15}
assert [9 * b - 3 for b in (1, 2)] == [6, 15] and 9 * 0 - 3 < 0; said("For one or two, that's {} or {}", 6, 15)
said("adding to six: {}", AND(o)); said("adding to fifteen: {}", AND(t)); said("{} numbers plus {} numbers", len(o), len(t)); said("{} numbers", len(v)); assert S(33) == 6 and big(33) == 0
print("ok", len(tie), len(v))
