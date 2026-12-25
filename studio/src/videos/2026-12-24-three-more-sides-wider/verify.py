"""verify.py for 2026-12-24-three-more-sides-wider (amc_practice_amc8_mock_test_template:c2-399). Exact arithmetic; spoken numbers are derived from the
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

choices, correct_index, gap = [9, 10, 12, 15, 18], 2, 6
g = lambda n, k=3: ext(n) - ext(n + k)
sols = [n for n in R_ if inn(n + 3) - inn(n) == gap]; assert sols == [12] == [choices[correct_index]]; ans = sols[0]
said("question", "sides does P have? " + ", ".join(w(c) for c in choices[:-1]).capitalize() + f", or {w(choices[-1])}?")
said("sol1-table", f"Nine sides: each turn is {w(ext(9))} degrees. With three more sides, {w(ext(12))}."); said("sol1-table", f"gap of {w(g(9))}, and we want six")
said("sol1-table", f"Ten sides: {w(ext(10))}. Thirteen sides: a bit under twenty-eight."); assert 27.5 < ext(13) < 28 and 8 < g(10) < 9
said("sol1-table", f"The next choice turns {w(ext(choices[2]))} degrees. With three more sides, {w(ext(choices[2] + 3))}. The gap is exactly {w(g(choices[2]))}")
reveal("sol1-table", 5, f"{C(ans)} sides!"); said("sol1-table", f"{w(inn(12))} degrees, and {w(inn(15))}. Six apart")
for k in (3, 4):
    for n in range(3, 300): assert g(n, k) == F(360 * (n + k) - 360 * n, n * (n + k)) == F(360 * k, n * (n + k))
said("sol2", f"three hundred sixty times three: {w(360 * 3)}"); P = F(1080, gap); said("sol2", f"{C(1080)} over six is {w(P)}")
pairs = [(d, P // d) for d in range(1, 14) if P % d == 0]; assert (10, 18) in pairs and [p for p in pairs if p[1] - p[0] == 3] == [(12, 15)]
assert 18 - 10 > 3
said("traps", "Choice D, fifteen, is the side count of Q"); assert choices[3] == ans + 3 and choices[4] == 6 * 3
said("traps", f"eighteen sides turn {w(ext(18))} degrees, twenty-one sides about {w(round(ext(21)))}. The gap is only about {w(round(g(18)))}")
said("traps", f"their gaps are too big: {w(g(9))}, and over eight")
assert all(g(n) > g(n + 1) for n in range(3, 500))
vs = [n for n in R_ if inn(n + 4) - inn(n) == 24]; assert vs == [6]
said("variant-answer", f"times four: {w(360 * 4)}"); assert F(1440, 24) == 60; said("variant-answer", f"by twenty-four: {w(60)}")
assert [n for n in range(1, 60) if n * (n + 4) == 60] == [6]; said("variant-answer", f"Five times nine is {w(5 * 9)}, too small")
reveal("variant-answer", 4, f"{C(6)} sides!"); said("variant-answer", f"angles of {w(ext(6))} and {w(ext(10))} degrees: {w(g(6, 4))} apart")

# pre-pause figure: fragments drawn with corners 126 and 133 degrees (off-scale)
for a in (126, 133):
    sides = 360 / (180 - a)
    assert min(choices, key=lambda c: abs(c - sides)) != ans
assert 133 - 126 != gap
for a in (140, 147): assert abs(360 / (180 - a) - 6) > 2      # variant fragments
assert 147 - 140 != 24

# choices and answer index against the bank itself (skipped where the vnt repo is absent)
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json"
if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-399" and "choices" in o: yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o: yield from find(x)
    q, = find(json.load(open(BANK)))
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == choices and q["correct_index"] == correct_index
print("all checks pass: P = 12 (C), variant 6")
