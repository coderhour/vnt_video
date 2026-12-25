"""verify.py for 2026-12-24-divisors-make-fifteen-twos (amc_practice_amc8_number_theory_template:c1-232). Exact arithmetic; spoken numbers are derived from the
maths, turned into words, and must then be found in narration.json."""
import json, os, re
from fractions import Fraction as F
ONES = ("zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen "
        "seventeen eighteen nineteen").split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    assert n == int(n) and 0 <= n < 10000, n
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    k, name = (1000, " thousand") if n >= 1000 else (100, " hundred")
    return w(n // k) + name + (" " + w(n % k) if n % k else "")
def C(n): return w(n).capitalize()
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
LINES = {s["id"]: s["lines"] for s in D["scenes"]}
def said(scene, text): assert text in " ".join(LINES[scene]), (scene, text)
def reveal(scene, i, text):
    """The answer has its own line, and no line of that solution before it gives the claim away."""
    assert LINES[scene][i] == text, LINES[scene][i]
    key = re.sub(r"^(the number is|it's) | (sides|degrees)!$|\.$", "", text.lower()); ids = list(LINES)
    first = ids.index("variant" if scene == "variant-answer" else "asked")
    before = [l for s in ids[first:ids.index(scene)] for l in LINES[s]] + LINES[scene][:i]
    assert not [l for l in before if re.search(rf"\b{key}\b(?!-)", l.lower())], key

from math import prod
def divs(n): return [d for d in range(1, n + 1) if n % d == 0]
def pw(m, p):
    k = 0
    while m % p == 0: m //= p; k += 1
    return k
def rises(n, p): return [pw(d, p) for d in divs(n)]
def lst(x): return ", ".join(w(i) for i in x)
choices, correct_index = [8, 16, 32, 64, 128], 2
# n itself divides the product, so n <= 2**15 and n is a power of two; also brute force every n up to 1500
assert [n for n in range(1, 1501) if prod(divs(n)) == 2 ** 15] == [32]
assert [2 ** k for k in range(16) if k * (k + 1) // 2 == 15] == [32] == [choices[correct_index]]
said("question", "Is it " + lst(choices[:-1]) + f", or {w(choices[-1])}?")
assert divs(6) == [1, 2, 3, 6] and prod(divs(6)) == 36; said("asked", "Six has four: one, two, three and six"); said("asked", "times six: thirty-six")
tot = {n: sum(rises(n, 2)) for n in choices}
assert divs(8) == [1, 2, 4, 8]; said("sol1-table", "one, two, four and eight"); said("sol1-table", f"each one: {lst(rises(8, 2))}. The product has {w(tot[8])} twos"); assert prod(divs(8)) == 2 ** tot[8]
for k in range(1, 12): assert set(divs(2 ** (k + 1))) - set(divs(2 ** k)) == {2 ** (k + 1)}
said("sol1-table", f"{w(pw(16, 2))} twos inside, so the total is {w(tot[8])} plus {w(pw(16, 2))}: {w(tot[16])}")
said("sol1-table", f"{w(pw(32, 2))} twos inside, and {w(tot[16])} plus {w(pw(32, 2))} is {w(tot[32])}")
assert tot[32] == 15; reveal("sol1-table", 5, f"The number is {w(32)}.")
assert list(tot.values()) == sorted(tot.values())
for k in range(1, 40):
    up = list(range(k + 1)); assert {x + y for x, y in zip(up, up[::-1])} == {k} and len(up) == k + 1 and 2 * sum(up) == k * (k + 1)
assert [k for k in range(1, 40) if k * (k + 1) == 2 * 15] == [5]; said("sol2", "Five times six is thirty")
assert len(divs(16)) == 5 and tot[16] == 10; said("traps", f"Sixteen does have {w(5)} divisors, but their twos only add up to {w(tot[16])}")
assert len(divs(32)) == 6 and 2 ** 6 == 64; said("traps", "with six divisors, the power is only five")
said("traps", f"its total was just {w(tot[8])}"); assert pw(128, 2) == 7; said("traps", f"Zero up to seven adds up to {w(tot[128])}")
vs = [n for n in range(1, 1501) if prod(divs(n)) == 3 ** 10]; assert vs == [81]
assert sum(rises(27, 3)) == 6 and pw(81, 3) == 4 and 3 ** 4 == 81 == 9 * 9; said("variant-answer", f"threes: {lst(rises(27, 3))}. That adds up to six")
reveal("variant-answer", 3, f"It's {w(81)}."); said("variant-answer", "Check: " + lst(divs(81))); said("variant-answer", lst(rises(81, 3)) + " make " + w(sum(rises(81, 3))))

# choices and answer index against the bank itself (skipped where the vnt repo is absent)
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json"
if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-232" and "choices" in o: yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o: yield from find(x)
    q, = find(json.load(open(BANK)))
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == choices and q["correct_index"] == correct_index
print("all checks pass: 32 (C), variant 81")
