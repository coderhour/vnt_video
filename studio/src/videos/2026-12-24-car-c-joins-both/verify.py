"""Checks for 2026-12-24-car-c-joins-both (amc_practice_amc8_mixed_template:c1-103). Every spoken number is computed, then looked up in narration.json."""
import json
from fractions import Fraction as F
from pathlib import Path
T = {s["id"]: " ".join(s["lines"]).lower() for s in json.load(open(Path(__file__).with_name("narration.json")))["scenes"]}
O = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TN = "twenty thirty forty fifty sixty seventy eighty ninety".split()
D = {3: "third", 4: "fourth", 5: "fifth", 6: "sixth", 10: "tenth", 15: "fifteenth", 20: "twentieth"}


def w(n):
    """Number -> spoken words."""
    n = F(n)
    if n.denominator == 2 and n > 1: return f"{w(n.numerator // 2)} and a half"
    if n.denominator != 1: return f"{w(n.numerator)} {D[n.denominator]}" + ("s" if n.numerator > 1 else "")
    n = int(n)
    if n < 20: return O[n]
    if n < 100: return TN[n // 10 - 2] + ("-" + O[n % 10] if n % 10 else "")
    return O[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")


def said(scene, *frags):
    for f in frags: assert f.lower() in T[scene], (scene, f)


choices, correct_index = [60, 70, 75, 80, 90], 2
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")
if BANK.exists():  # the typed choices are the bank's, in its order
    def find(x):
        if isinstance(x, dict): return x if x.get("id") == "c1-103" else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list): return next((r for v in x if (r := find(v))), None)
    q = find(json.load(open(BANK))); assert [int(c.strip("\\()")) for c in q["choices"]] == choices and q["correct_index"] == correct_index
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))

def meet(a, b, sb, sc):
    """A leaves at 0 h, B at sb, C at sc. Search minute by minute for the moment B is level with A; return (time, distance, C's speed)."""
    for t in range(int(sb * 60) + 1, 24 * 60):
        if F(a * t, 60) == b * (F(t, 60) - sb): return F(t, 60), F(a * t, 60), F(a * t, 60) / (F(t, 60) - sc)


H = F(1, 2)
t, d, ans = meet(50, 60, H, 1)
assert (t, d) == (3, 150) and ans == choices[correct_index] == 75
said("question", "at noon, driving fifty", "at twelve thirty, on the same road, at sixty", "leaves at one o'clock")
lead, gain = 50 * H, 60 - 50
said("sol1-catch", f"half of fifty is {w(lead)}, so it's {w(lead)} miles ahead", f"gains {w(gain)} miles every hour", f"{w(lead)} over {w(gain)} is {w(t-H)} hours", f"brings us to {w(t)} o'clock",
     f"{w(t)} hours at fifty: {w(d)} miles", f"two hours is {w(120)} miles, and half an hour is {w(30)}"); assert 2*60 + 30 == d and (t-H)*60 == d and lead/gain == t-H
said("sol1-c", f"those same {w(d)} miles", f"at {w(t)}, so it has {w(t-1)} hours", f"{w(ans)} miles per hour!")
pa, pb = 50 * 1, 60 * (1 - H); two = (pa - pb) / gain; assert two == t - 1 == 2
said("sol2", f"it's at {w(pa)} miles", f"it's at {w(pb)}", f"car b is {w(pa-pb)} miles behind a and gains {w(gain)}", f"in {w(two)} hours", f"lead of {w(pa)} miles", f"gain {w(pa/two)} miles each hour",
     f"fifty plus {w(pa/two)}: {w(50+pa/two)}")
# traps: where C is at the meeting time for each wrong speed
assert (1 - H) * 60 == 30 and 60 == choices[0]; said("traps", "sixty is car b's speed", "stay thirty miles behind b")
off = {c: c * (t - 1) - d for c in choices}; assert [c for c in choices if off[c] == 0] == [75]
said("traps", f"c would go {w(70*2)} miles. that's {w(-off[70])} miles short", f"eighty is {w(80*2)} miles, {w(off[80])} miles past", f"{w(90*2)} miles in two hours. that's {w(off[90])} miles too far")
# variant
t, d, v = meet(36, 48, 1, 2); assert (t, d, v) == (4, 144, 72) and v not in choices
said("variant", "at noon at thirty-six", "at one o'clock, on the same road, at forty-eight", "at two o'clock")
said("variant-answer", f"a is {w(36)} miles ahead", f"forty-eight minus thirty-six: {w(12)} miles", f"over twelve is {w(t-1)} hours", f"at {w(t)} o'clock", f"{w(t)} hours at thirty-six: {w(d)} miles", f"it has {w(t-2)} hours", f"{w(v)} miles per hour!")
print("all checks pass: 75, variant 72")
