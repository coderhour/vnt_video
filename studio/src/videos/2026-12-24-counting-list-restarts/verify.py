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
CH, CI = bank("amc_practice_amc8_arithmetic_template:c1-926")
runs = lambda k: list(range(1, k + 1))
L = [x for k in range(1, 40) for x in runs(k)]
ANSWER = sum(L[:100])
assert ANSWER == 500 == int(CH[CI]) and CH == ["455", "495", "500", "510", "560"]
assert sum(runs(13)) == 91 == 13 * 14 // 2 and 91 + 14 == 105 and L[91:100] == runs(9)
s = [sum(runs(k)) for k in range(1, 14)]
says("sol1-sums", ", ".join(map(w, s[:7])), ", ".join(map(w, s[7:12])) + ", and " + w(s[12]))
pairs = [s[i] + s[i + 1] for i in range(0, 12, 2)]
assert pairs == [4, 16, 36, 64, 100, 144] == [(2 * k)**2 for k in range(1, 7)] and sum(pairs) == 364 and 364 + 91 == 455 == sum(s)
assert sum(runs(9)) == 45
cnt = {x: L[:100].count(x) for x in set(L[:100])}
assert [cnt[x] for x in range(1, 14)] == [14, 13, 12, 11, 10, 9, 8, 7, 6, 4, 3, 2, 1]
assert [x * cnt[x] for x in (1, 2, 3)] == [14, 26, 36]
assert sum(x * cnt[x] for x in range(1, 10)) == 390 and sum(x * cnt[x] for x in range(10, 14)) == 110
# traps
assert sum(L[:91]) == 455 and 455 + 45 - 5 == 495 and 455 + sum(runs(10)) == 510 == sum(L[:101]) and sum(L[:105]) == 560
VARIANT = sum(L[:40])
assert VARIANT == 130 and sum(runs(8)) == 36 and 36 + 9 > 40 and L[36:40] == [1, 2, 3, 4]
assert [s[i] + s[i + 1] for i in range(0, 8, 2)] == [4, 16, 36, 64] and sum(s[:8]) == 120
says("sol2", "ones add up to " + w(1 * cnt[1]), "twos to " + w(2 * cnt[2]), w(390), w(110), w(cnt[9]) + " nines", w(cnt[10]) + " tens")
assert 455 + sum(x for x in runs(9) if x != 5) == int(CH[1])      # B: the 5 skipped
print("OK", ANSWER, VARIANT)
