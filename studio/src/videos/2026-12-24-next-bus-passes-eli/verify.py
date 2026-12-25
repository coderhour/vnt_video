"""Checks for 2026-12-24-next-bus-passes-eli (amc_practice_amc8_mock_test_template:c2-086). Every spoken number is computed, then looked up in narration.json."""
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


choices, correct_index = [5, 10, 12, 15, 20], 3
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json")
if BANK.exists():  # the typed choices are the bank's, in its order
    def find(x):
        if isinstance(x, dict): return x if x.get("id") == "c2-086" else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list): return next((r for v in x if (r := find(v))), None)
    q = find(json.load(open(BANK))); assert [int(c.strip("\\()")) for c in q["choices"]] == choices and q["correct_index"] == correct_index
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))

def passes(every, bus, bike):
    """Buses leave at every*k minutes from 0; the bike starts 30 miles down the road at minute 0, riding away. Minutes when a bus is level with it."""
    return [F(30 * 60 + bus * every * k, bus - bike) for k in range(8)]


def gap(every, bus, bike):
    p = passes(every, bus, bike)
    for k, t in enumerate(p): assert F(bus, 60) * (t - every * k) == 30 + F(bike, 60) * t and t > every * k
    g = {b - a for a, b in zip(p, p[1:])}; assert len(g) == 1
    return g.pop()


ans = gap(10, 30, 10); assert ans == choices[correct_index] == 15
said("question", "every ten minutes", "at thirty miles per hour", "at ten miles per hour")
sp, gain = F(30 * 10, 60), 30 - 10
said("sol1-space", f"ten minutes is {w(F(10,60))} of an hour. {w(F(10,60))} of thirty is {w(sp)}, so they're {w(sp)} miles apart", f"stays {w(sp)} miles")
said("sol1-gain", f"is {w(sp)} miles behind him", f"thirty minus ten: {w(gain)} miles every hour", f"{w(sp)} over {w(gain)} is {w(sp/gain)} of an hour", f"{w(sp/gain)} of sixty minutes", f"{w(ans)} minutes! choice {'abcde'[correct_index]}")
r = F(30, 10); assert ans * (1 - 1 / r) == 10
said("sol2", f"{w(r)} times as fast. it needs {w(1/r)} of his time", f"first {w(1-1/r)} of eli's time are the ten minutes", f"if {w(1-1/r)} is ten minutes, {w(1/r)} is {w(ans/r)}", f"is three of those: {w(ans)}")
# traps
assert [choices[0], choices[1], choices[4]] == [sp, 10, gain]
f12 = F(choices[2], 60); left = sp - f12 * gain; assert ans > 10 and left == 1
said("traps", "choice b, ten, is how often", f"choice a, {w(sp)}, is the space", f"choice e, {w(gain)}, is how fast", f"twelve minutes is {w(f12)} of an hour, and {w(f12)} of twenty is {w(f12*gain)}", f"gained {w(f12*gain)} miles. it's still {w(left)} mile behind")
# variant
v = gap(15, 40, 15); assert v == 24 and v not in choices
sp, gain = F(40 * 15, 60), 40 - 15; h = sp / gain
said("variant", "every fifteen minutes and drive at forty", "at fifteen miles per hour")
said("variant-answer", f"is {w(F(15,60))} of an hour, and {w(F(15,60))} of forty is {w(sp)} miles", f"forty minus fifteen is {w(gain)} miles", f"{w(sp)} over {w(gain)} is {w(h)} of an hour. {w(F(1,5))} of sixty is {w(12)}",
     f"{w(v)} minutes!", f"in {w(h)} of an hour, eli rides {w(h*15)} miles, and the bus drives {w(h*40)}. that's {w(h*40-h*15)} miles more"); assert h * 60 == v
print("all checks pass: 15, variant 24")
