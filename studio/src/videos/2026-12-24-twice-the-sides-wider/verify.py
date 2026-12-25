"""verify.py for 2026-12-24-twice-the-sides-wider (amc_practice_amc8_mixed_template:c1-661). Exact arithmetic; spoken numbers are derived from the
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

choices, correct_index, gap = [6, 8, 10, 12, 24], 3, 15
sols = [n for n in R_ if inn(2 * n) - inn(n) == gap]
assert sols == [12] == [choices[correct_index]]; ans = sols[0]
said("question", "sides does R have? " + ", ".join(w(c) for c in choices[:-1]).capitalize() + f", or {w(choices[-1])}?")

said("sol1-half", f"a square turns {w(ext(4))} degrees, an octagon {w(ext(8))}"); assert ext(8) == ext(4) / 2
for n in range(3, 300): assert ext(2 * n) == ext(n) / 2 and ext(n) - ext(2 * n) == ext(2 * n)
said("sol1-half", f"If one half is {w(gap)}, the whole outside angle is {w(2 * gap)} degrees.")
assert F(360, 2 * gap) == ans; reveal("sol1-half", 5, f"{C(ans)} sides!")

said("sol1-half", f"R has {w(inn(ans))} degrees, and Q has {w(inn(2 * ans))}")
for n in (10, 12):
    said("sol2", f"{C(n)} sides turn {w(ext(n))} degrees, {w(2 * n)} sides turn {w(ext(2 * n))}. The gap is {w(ext(n) - ext(2 * n))}")
assert choices[2] == 10 and choices[3] == 12 and all(360 % c == 0 for c in choices)
gaps = [ext(n) - ext(2 * n) for n in range(3, 300)]; assert gaps == sorted(gaps, reverse=True) and len(set(gaps)) == len(gaps)

assert 2 * ans == 24 and F(360, gap) == 24; said("traps", "Choice E, twenty-four"); assert choices[4] == 24
said("traps", f"You'd also get {w(F(360, gap))} from three hundred sixty over {w(gap)}")
assert choices[0] == 6 == F(360, 2 * gap) / 2
said("traps", f"six sides turn {w(ext(6))} degrees, twelve sides turn {w(ext(12))}. That gap is {w(ext(6) - ext(12))}, double what we need")
assert ext(6) - ext(12) == 2 * gap
assert choices[1] == 8 and 22 < ext(8) - ext(16) < 23 and ext(16) == ext(8) / 2; said("traps", f"Choice B, eight, turns {w(ext(8))} degrees. The gap is half of that")
said("traps", "over twenty-two degrees")

said("traps", f"Choice C, ten, comes closer, but we saw its gap: {w(ext(10) - ext(20))} degrees")
assert abs(ext(10) - ext(20) - gap) < min(abs(ext(n) - ext(2 * n) - gap) for n in (6, 8))
vg = 48; vs = [n for n in R_ if inn(3 * n) - inn(n) == vg]; assert vs == [5]; v = vs[0]
said("variant", f"{w(vg)} degrees larger"); third = F(vg, 2); assert third == ext(3 * v) == ext(v) / 3
said("variant-answer", f"Two thirds is {w(vg)} degrees, so one third is {w(third)}, and the whole turn is {w(ext(v))}")
reveal("variant-answer", 3, f"{C(v)} sides!")
said("variant-answer", f"corner is {w(inn(v))} degrees. With {w(3 * v)} sides, it's {w(inn(3 * v))}"); assert inn(15) - inn(5) == vg

# pre-pause figure: fragments drawn with corners 126 and 133 degrees (off-scale)
for a in (126, 133):
    sides = 360 / (180 - a)
    assert min(choices, key=lambda c: abs(c - sides)) != ans and abs(sides - vs[0]) > 1
assert 133 - 126 != gap

# choices and answer index against the bank itself (skipped where the vnt repo is absent)
BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json"
if os.path.exists(BANK):
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-661" and "choices" in o: yield o
            o = list(o.values())
        if isinstance(o, list):
            for x in o: yield from find(x)
    q, = find(json.load(open(BANK)))
    assert [int(re.sub(r"\D", "", c)) for c in q["choices"]] == choices and q["correct_index"] == correct_index
print("all checks pass: R = 12 (D), variant 5")
