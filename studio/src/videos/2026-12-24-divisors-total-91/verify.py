"""Recomputes every number the narration states; says(...) checks that the spoken words match the computed ones."""
import json, pathlib
from fractions import Fraction as F
from itertools import product
D = pathlib.Path(__file__).parent
TXT = " ".join(l for s in json.loads((D / "narration.json").read_text())["scenes"] for l in s["lines"])
SC = {s["id"]: " ".join(s["lines"]) for s in json.loads((D / "narration.json").read_text())["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
def says(scene, *phrases):
    for p in phrases: assert p.lower() in SC[scene].lower(), (scene, p)
def bank(q):
    b, i = q.split(":")
    d = json.loads(pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{b}.json").read_text())
    def find(x):
        if isinstance(x, dict):
            if x.get("id") == i and "prompt" in x: return x
            x = list(x.values())
        if isinstance(x, list):
            for y in x:
                r = find(y)
                if r: return r
    q = find(d); return [c.strip("\\()") for c in q["choices"]], q["correct_index"]
CH, CI = bank("amc_practice_amc8_number_theory_template:c1-226")
sig = lambda n: sum(d for d in range(1, n + 1) if n % d == 0)
twos = [2**(k + 1) - 1 for k in range(8)]; threes = [sum(3**i for i in range(k + 1)) for k in range(6)]
smooth = lambda top: [2**a * 3**b for a in range(9) for b in range(6) if 2**a * 3**b <= top]
sol = [n for n in smooth(200) if sig(n) == 91]           # n <= its divisor sum, so this range is complete
assert len(sol) == 1; ANSWER = sol[0]
assert ANSWER == 36 == int(CH[CI]) and CH == ["18", "24", "36", "48", "54"]
assert [1 + 2 + 4, 3 + 6 + 12, sig(12)] == [7, 21, 28] and 7 * 4 == 28
assert all(sig(2**a * 3**b) == twos[a] * threes[b] for a in range(7) for b in range(5))
says("sol1-match", "Those sums are " + ", ".join(w(t) for t in twos[:5]) + ", and " + w(twos[5]) + ".", "The totals: " + ", ".join(w(t) for t in threes if t < 91) + ".")
assert 91 not in twos + threes
fp = lambda n: [(a, n // a) for a in range(1, n + 1) if n % a == 0 and a <= n // a]
assert fp(91) == [(1, 91), (7, 13)] and 7 in twos and 13 in threes and 13 not in twos and 7 not in threes
# sol2: parity
assert all(t % 2 for t in twos) and [t % 2 for t in threes] == [1, 0, 1, 0, 1, 0]
e3 = lambda n: 0 if n % 3 else 1 + e3(n // 3)
assert [e3(int(c)) for c in CH] == [2, 1, 2, 1, 3]
# sums of the wrong choices, as spoken products
assert [sig(int(c)) for c in CH] == [39, 60, 91, 124, 120] == [3 * 13, 15 * 4, 7 * 13, 31 * 4, 3 * 40]
v = [n for n in smooth(400) if sig(n) == 195]
assert len(v) == 1; VARIANT = v[0]
assert VARIANT == 72 and fp(195) == [(1, 195), (3, 65), (5, 39), (13, 15)]
assert [p for p in fp(195) if (p[0] in twos and p[1] in threes) or (p[1] in twos and p[0] in threes)] == [(13, 15)] and 13 not in twos and 15 not in threes
def jump(ts, n): return max(t for t in ts if t < n), min(t for t in ts if t > n)
assert 195 not in twos + threes
says("variant-answer", *(" to ".join(map(w, jump(ts, 195))) for ts in (twos, threes)))
print("OK", ANSWER, VARIANT)
