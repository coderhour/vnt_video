"""Checks for 2026-12-24-car-b-heads-home (amc_practice_amc8_arithmetic_template:c1-435). Every spoken number is computed, then looked up in narration.json."""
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


choices, correct_index = [120, 160, 180, 200, 240], 3
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")
if BANK.exists():  # the typed choices are the bank's, in its order
    def find(x):
        if isinstance(x, dict): return x if x.get("id") == "c1-435" else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list): return next((r for v in x if (r := find(v))), None)
    q = find(json.load(open(BANK))); assert [int(c.strip("\\()")) for c in q["choices"]] == choices and q["correct_index"] == correct_index
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))

def run(a, b, start_a, start_b):
    """Minute-by-minute simulation. Returns (catch hour, catch miles, B home hour, A's miles then, position log at whole hours)."""
    pa = pb = F(0); t = start_a * 60; back = False; log = {}; catch = None
    while True:
        if t % 60 == 0: log[t // 60] = (pa, pb, back)
        if t > start_b * 60 and not back and pb == pa: back, catch = True, (F(t, 60), pa)
        if back and pb == 0: return *catch, F(t, 60), pa, log
        assert t < 24 * 60 and (back or pb <= pa)
        pa += F(a, 60)
        if t >= start_b * 60: pb += F(-b if back else b, 60)
        t += 1


c, m, h, ans, log = run(40, 60, 8, 9)
assert (c, m, h) == (11, 120, 13) and ans == choices[correct_index] == 200
said("question", "at eight, car a leaves home. it drives forty", "at nine and follows on the same road at sixty")
said("sol1-chase", f"at nine, car a has driven one hour, so it's {w(log[9][0])} miles", f"at ten, a is at {w(log[10][0])} miles, and b is at {w(log[10][1])}",
     f"at eleven, a is at {w(log[11][0])}. b has driven {w(c-9)} hours at sixty"); assert log[9][1] == 0 and log[11][0] == log[11][1]
said("sol1-home", f"it's {w(m)} miles from home", f"{w(m)} over sixty is {w(m/60)} hours", f"home at {w(h-12)} in the afternoon", f"is {w(h-8)} hours", f"{w(ans)} miles from home!")
gap, gain = 40 * (9 - 8), 60 - 40; out = F(gap, gain); assert out == c - 9
said("sol2", f"a is {w(gap)} miles ahead", f"sixty minus forty: {w(gain)} miles", f"{w(gap)} over {w(gain)} is {w(out)} hours", f"that's {w(2*out)} hours for b",
     f"four times forty. that's {w(2*out*40)} miles", f"that's {w(2*out*40+gap)}")
# traps
assert [m, (h-9)*40, F(9, 2)*40, 2*m] == [choices[0], choices[1], choices[2], choices[4]]
said("traps", f"{w(m)} is where b catches a", f"{w(h-c)} more hours after that, so it gets {w((h-c)*40)} miles farther", f"{w((h-9)*40)}? that's", f"only b's {w(h-9)} hours", f"drives for {w(h-8)}",
     f"{w(2*m)} is how far b drives in all: {w(m)} out")
t180 = F(180, 40); done = 8 + t180 - c; assert 8 + t180 == F(25, 2)
said("traps", f"after {w(t180)} hours, at twelve thirty", f"back for {w(done)} hours: {w(done*60)} miles", f"still has {w(m-done*60)} miles to go")
# variant
c, m, h, v, log = run(30, 40, 8, 9); assert v == 210 and v not in choices
said("variant", "at eight and drives at thirty", "at nine, follows at forty")
said("variant-answer", f"a is {w(log[9][0])} miles ahead", f"forty minus thirty: {w(10)} miles", f"thirty over ten is {w(c-9)} hours", f"and {w(h-c)} more", f"{w(h-9)} hours for b", f"drives for {w(h-8)} hours", f"{w(v)} miles!")
print("all checks pass: 200, variant 210")
