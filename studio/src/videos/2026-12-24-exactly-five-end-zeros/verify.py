"""Checks amc_practice_amc8_number_theory_template:c1-655: answer, variant and every number the narration states."""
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
        if o.get("id") == "c1-655" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = bank(v)
            if r: return r
q = bank(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")))
CI = q["correct_index"]
CH = [int(c.strip("\\()")) for c in q["choices"]]

def z(n):
    s = str(math.factorial(n)); return len(s) - len(s.rstrip("0"))
Z = {n: z(n) for n in range(1, 400)}; assert all(Z[n] <= Z[n + 1] for n in range(1, 399))          # never comes back down
def fives(n):
    c = 0
    while n % 5 == 0: n //= 5; c += 1
    return c
assert all(Z[n] == sum(fives(k) for k in range(1, n + 1)) for n in range(1, 200))
hits = lambda k: [n for n in Z if Z[n] == k]
assert len(hits(5)) == CH[CI] == 0 and CI == 0; said("Is it {}", OR(CH))
assert math.factorial(6) == 720 and Z[6] == 1; said("six factorial is {}", 720)
assert [Z[n] for n in (5, 10, 15, 20)] == [1, 2, 3, 4] and {Z[n] for n in range(20, 25)} == {4} and Z[25] == 6
said("from {} straight to {}", Z[24], Z[25])
f = str(math.factorial(24)); assert len(f) == 24 and f.endswith("9360000") and 936 * 25 == 23400 and math.factorial(25) == 25 * math.factorial(24)
assert (25 * int(f.rstrip("0"))) % 1000 == 400                                                      # digits farther left can't change the ending
said("{} times {} is {}", 936, 25, 936 * 25); assert Z[24] + 2 == Z[25]; said("Four old zeros plus two new ones is {}. And ending zeros never go away", Z[25])
# traps
assert CH == [0, 1, 4, 5, 6] and CH[2] == Z[24] and CH[4] == Z[25] and 25 // 5 == 5
one_five = [n for n in range(1, 100) if n // 5 == 5]; assert (one_five[0], one_five[-1], len(one_five)) == (25, 29, CH[3]); said("Then {} to {} would all fit", 25, 29)
# every multiple of 25 jumps by more than one; no other n does
assert all((Z[n] - Z[n - 1] > 1) == (n % 25 == 0) for n in range(2, 400))
# variant
v = hits(12); assert v == [50, 51, 52, 53, 54] and Z[49] == 10 and 49 // 5 == 9 and Z[50] == 12
said("Count them: {}", v); said("{} factorial has {} multiples of five", 49, 9); said("jumps from {} to {}", Z[49], Z[50]); said("{} numbers", len(v))
print("ok", len(hits(5)), len(v))
