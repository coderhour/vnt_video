"""Checks amc_practice_amc8_number_theory_template:c1-216: answer, variant and every number the narration states."""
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
        if o.get("id") == "c1-216" and "prompt" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            r = bank(v)
            if r: return r
q = bank(json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json")))
CI = q["correct_index"]
CH = [int(c.strip("\\()")) for c in q["choices"]]

D = lambda n: [d for d in range(1, n + 1) if n % d == 0]; prod = math.prod
works = lambda k, hi: [n for n in range(2, hi) if prod(D(n)[:-1]) == n ** k]
W2 = works(2, 400); assert W2[0] == CH[CI] == 12 and CI == 1; said("Is it {}", OR(CH))
assert all((prod(D(n)[:-1]) == n * n) == (prod(D(n)) == n ** 3) == (len(D(n)) == 6) for n in range(2, 400))
assert prod(D(10)[:-1]) == 10; said("Its proper divisors are {}", AND(D(10)[:-1]))
said("{} has six: {}", 20, AND(D(20))); assert len(D(20)) == 6 and 20 in W2 and all(a * b == 20 for a, b in ((1, 20), (2, 10), (4, 5))) and prod(D(20)) == 20 ** 3
assert all(len(D(k * k)) % 2 == 1 and k * k not in W2 for k in range(2, 20))
c = lambda k: [n for n in range(2, 12) if len(D(n)) == k]
said("{} are prime", AND(c(2))); said("{} have three divisors. {} have four", AND(c(3)), AND(c(4))); assert len(c(2) + c(3) + c(4)) == 10
said("has {} and itself. Six divisors", D(12)[:-1]); said("times six is {}", prod(D(12)[:-1])); assert prod(D(12)[:-1]) == 144 == 12 ** 2
six = [n for n in range(2, 2000) if len(D(n)) == 6]; P = [p for p in range(2, 1000) if len(D(p)) == 2]
shape = {p ** 5 for p in P} | {p * p * r for p in P for r in P if p != r}; assert six == sorted(n for n in shape if n < 2000)
assert min(p ** 5 for p in P) == 32 and sorted(n for n in shape)[:3] == [12, 18, 20]
def rule(n):
    r = 1
    for p in P:
        e = 0
        while n % p == 0: n //= p; e += 1
        r *= e + 1
    return r
assert all(rule(n) == len(D(n)) for n in range(2, 400)); said("how many times it appears, plus one")   # the divisor-count rule
# traps
assert 18 in W2; said("{} multiply to eighteen squared", AND(D(18)[:-1])); assert prod(D(8)) == 64 == 8 ** 2 and prod(D(8)[:-1]) == 8
said("sixteen: {} multiply to {}", AND(D(16)[:-1]), prod(D(16)[:-1])); assert 16 ** 2 == 256
assert len(D(24)) == 8 and prod(D(24)[:-1]) == 24 ** 3 and CH == [8, 12, 16, 18, 24]
# variant
v = works(1, 31); assert len(v) == 9 and all(len(D(n)) == 4 for n in v) and v == [n for n in range(2, 31) if len(D(n)) == 4]
t2 = [2 * p for p in P if p > 2 and 2 * p <= 30]; t3 = [3 * p for p in P if p > 3 and 3 * p <= 30]; cu = [p ** 3 for p in P if p ** 3 <= 30]
assert sorted(t2 + t3 + cu) == v and 5 * 7 > 30 and 3 * 11 > 30 and [len(t2), len(t3), len(cu)] == [5, 2, 2]
said("Two times {}: {}", OR([n // 2 for n in t2]), AND(t2)); said("Three times five or seven: {}", AND(t3)); said("two cubes: {}", AND(cu)); said("{} numbers", len(v))
print("ok", W2[0], len(v))
