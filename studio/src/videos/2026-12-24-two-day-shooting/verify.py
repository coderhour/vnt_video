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
CH, CI = bank("amc_practice_amc8_arithmetic_template:c1-187")
def best(days):
    """days: (Ana made, Ana took, Bo took); all of Bo's possible (made per day), brute force"""
    ok = [m for m in product(*[range(b + 1) for *_, b in days]) if all(F(x, b) < F(a, t) for x, (a, t, b) in zip(m, days))]
    top = max(map(sum, ok)); return top, [m for m in ok if sum(m) == top]
days = [(4, 5, 10), (3, 10, 5)]
ANSWER, how = best(days)
assert ANSWER == 8 == int(CH[CI]) and how == [(7, 1)] and CH == ["6", "7", "8", "9", "10"]
ties = [F(a, t) * b for a, t, b in days]
assert ties == [8, F(3, 2)]
ana = 4 + 3
assert ana == 7 and 5 + 10 == 15 == 10 + 5 and ANSWER > ana
assert F(4, 5) == F(8, 10) and F(1, 5) == F(2, 10) < F(3, 10) < F(2, 5) == F(4, 10)
says("sol1-answer", "plus three is only " + w(ana), "took " + w(15) + " shots")
# traps as spoken
assert ana - 1 == 6                      # A: total kept below Ana's total
assert how[0][0] == 7                    # B: Monday only
assert ties[0] + how[0][1] == 9          # D: tie on Monday
assert ties[0] + 2 == 10                 # E: tie on Monday, 1.5 rounded up
v = [(3, 5, 15), (1, 4, 10)]
VARIANT, vh = best(v)
assert VARIANT == 10 and vh == [(8, 2)] and [F(a, t) * b for a, t, b in v] == [9, F(5, 2)]
# solution 2 as spoken, and the traps from their own stories
assert max(F(k, 10) for k in range(11) if F(k, 10) < F(8, 10)) == F(7, 10) and max(k for k in range(6) if F(2 * k, 10) < F(3, 10)) == 1
assert max(a + b for a in range(11) for b in range(6) if a + b < ana) == int(CH[0])
assert int(ties[0]) + int(ties[1] + F(1, 2)) == int(CH[4])
assert days[0][2] > days[1][2] and days[0][1] < days[1][1]      # Bo shoots most on Monday, Ana on Tuesday
says("variant-answer", "a tie is " + w(9), "at most " + w(8), "at most " + w(2), w(VARIANT) + " shots")
print("OK", ANSWER, VARIANT)
