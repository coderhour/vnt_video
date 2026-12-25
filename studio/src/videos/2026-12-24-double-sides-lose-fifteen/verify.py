"""verify.py for 2026-12-24-double-sides-lose-fifteen (amc_practice_amc8_geometry_template:c1-112). Exact arithmetic; spoken numbers are derived from the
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

choices, correct_index, gap = [6, 8, 12, 15, 24], 2, 15
sols = [n for n in R_ if ext(n) - ext(2 * n) == gap]
assert sols == [12] == [choices[correct_index]]; ans = sols[0]
said("question", "What is n? " + ", ".join(w(c) for c in choices[:-1]).capitalize() + f", or {w(choices[-1])}?")

said("sol1-half", f"a square turns {w(ext(4))} degrees, an octagon {w(ext(8))}"); assert ext(8) == ext(4) / 2
for n in range(3, 300): assert ext(2 * n) == ext(n) / 2 and ext(n) - ext(2 * n) == ext(2 * n)
said("sol1-half", f"If one half is {w(gap)}, the whole outside angle is {w(2 * gap)} degrees.")
assert F(360, 2 * gap) == ans; reveal("sol1-half", 5, f"{C(ans)} sides!")

said("sol1-half", f"{w(2 * ans)} sides turn {w(ext(2 * ans))} degrees each, and {w(ext(ans))} minus {w(ext(2 * ans))} is {w(gap)}")
for n in range(3, 300): assert F(360, 2 * n) == F(180, n) and F(360, n) - F(180, n) == F(180, n)
said("sol2", f"one hundred eighty divided by {w(gap)} is {w(F(180, gap))}"); assert F(180, gap) == ans

assert 2 * ans == 24 and F(360, gap) == 24; said("traps", "Choice E, twenty-four"); assert choices[4] == 24
said("traps", f"You'd also get {w(F(360, gap))} from three hundred sixty over {w(gap)}")
assert choices[0] == 6 == F(360, 2 * gap) / 2
said("traps", f"six sides turn {w(ext(6))} degrees, twelve sides turn {w(ext(12))}. That gap is {w(ext(6) - ext(12))}, double what we need")
assert ext(6) - ext(12) == 2 * gap
assert choices[1] == 8 and 22 < ext(8) - ext(16) < 23 and ext(16) == ext(8) / 2; said("traps", f"Choice B, eight, turns {w(ext(8))} degrees. The gap is half of that")
said("traps", "over twenty-two degrees")

said("traps", "Choice D, fifteen, is the gap itself"); assert choices[3] == gap
vg = 20; vs = [n for n in R_ if ext(n) - ext(2 * n) == vg]; assert vs == [9]
said("variant", f"{w(vg)} degrees larger"); said("variant-answer", f"is {w(ext(9))} degrees. Three hundred sixty divided by {w(ext(9))}")
reveal("variant-answer", 2, f"{C(vs[0])} sides!")
said("variant-answer", f"{w(18)} sides turn {w(ext(18))} degrees each, and {w(ext(9))} minus {w(ext(18))} is {w(vg)}")

# pre-pause figure: fragments drawn with corners 126 and 133 degrees (off-scale)
for a in (126, 133):
    sides = 360 / (180 - a)
    assert min(choices, key=lambda c: abs(c - sides)) != ans and abs(sides - vs[0]) > 1
assert 133 - 126 != gap

# choices and answer index against the bank itself (skipped where the vnt repo is absent)
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_geometry_template.json"
if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-112" and "choices" in o: yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o: yield from find(x)
    q, = find(json.load(open(BANK)))
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == choices and q["correct_index"] == correct_index
print("all checks pass: n = 12 (C), variant 9")
