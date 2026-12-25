"""verify.py for 2026-12-24-third-of-the-turn (amc_practice_amc8_mixed_template:c1-671). Exact arithmetic; spoken numbers are derived from the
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

def ext(n): return F(360, n)
def inn(n): return 180 - ext(n)
for n in range(3, 200):          # independent check: n corners share (n - 2) triangles of 180
    assert inn(n) == F((n - 2) * 180, n) and n * ext(n) == 360
R_ = range(3, 1500)

choices, correct_index = [120, 150, 156, 160, 165], 3
sols = [n for n in R_ if ext(n) == 3 * ext(n + 12)]; assert sols == [6]; a = sols[0]; b = a + 12; ans = inn(b)
assert ans == choices[correct_index] == 160
said("question", ", ".join(w(c) for c in choices[:-1]).capitalize() + f", or {w(choices[-1])}?")
assert b == 3 * a and F(12, 2) == a
said("sol1-blocks", f"A has {w(a)} sides, and B has three times {w(a)}: {w(b)} sides")
said("sol1-blocks", f"divided by {w(b)}: {w(ext(b))} degrees"); reveal("sol1-blocks", 5, f"{C(ans)} degrees!")
said("sol1-blocks", f"{w(a)} sides turn {w(ext(a))} degrees each, and {w(ext(a))} is three times {w(ext(b))}")
for n in R_: assert (F(1, n) == F(3, n + 12)) == (n + 12 == 3 * n) == (2 * n == 12)
said("sol2", f"two fewer than the sides, so {w(b - 2)}"); assert F((b - 2) * 180, b) == ans
said("sol2", f"{C(b - 2)} times one hundred eighty, shared by {w(b)} corners, is {w(ans)} again")
# traps: turn each choice back into a side count for B, then test "3 times"
side = {c: F(360, 180 - c) for c in choices}
assert side[120] == a and side[150] == 12 and side[156] == 15 and side[165] == 24
assert inn(a) == 120 and b - a == 12
said("traps", f"Choice C, one hundred fifty-six, fits {w(side[156])} sides. Then A would have {w(side[156] - 12)}, a triangle")
said("traps", f"triangle turns {w(ext(3))} degrees, the other {w(ext(15))}. That's {w(ext(3) / ext(15))} times")
said("traps", f"fits {w(side[165])} sides. Then A would have {w(side[165] - 12)}")
said("traps", f"Twelve sides turn {w(ext(12))} degrees, twenty-four sides turn {w(ext(24))}. That's only {w(ext(12) / ext(24))} times")
vs = [n for n in R_ if ext(n) == 4 * ext(n + 15)]; assert vs == [5] and F(15, 3) == 5
said("variant-answer", f"one block is {w(5)}, and B has {w(20)} sides"); assert 5 + 15 == 20 == 4 * 5
said("variant-answer", f"divided by twenty is {w(ext(20))}. Take {w(ext(20))} from one hundred eighty")
reveal("variant-answer", 3, f"{C(inn(20))} degrees!"); assert inn(20) == 162
# pre-pause figure: fragments drawn with corners 126 (A) and 133 (B), off-scale
for x in (126, 133): assert min(choices, key=lambda c: abs(c - x)) == 120 != ans
assert F(180 - 126, 180 - 133) < F(3, 2)      # the drawn turns are nowhere near 3 to 1

# choices and answer index against the bank itself (skipped where the vnt repo is absent)
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-671" and "choices" in o: yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o: yield from find(x)
    q, = find(json.load(open(BANK)))
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == choices and q["correct_index"] == correct_index
print("all checks pass: 160 (D), variant 162")
