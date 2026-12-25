"""Checks for 2026-12-24-cyclist-meets-town-buses (amc_practice_amc8_arithmetic_template:c1-437). Every spoken number is computed, then looked up in narration.json."""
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


choices, correct_index = [6, 8, 10, 12, 15], 1
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json")
if BANK.exists():  # the typed choices are the bank's, in its order
    def find(x):
        if isinstance(x, dict): return x if x.get("id") == "c1-437" else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list): return next((r for v in x if (r := find(v))), None)
    q = find(json.load(open(BANK))); assert [int(c.strip("\\()")) for c in q["choices"]] == choices and q["correct_index"] == correct_index
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))

def gap(every, bus, bike):
    """The cyclist starts 60 km from town at minute 0 and rides in; buses leave at every*k. Meeting minutes, checked by position."""
    p = [F(60 * 60 + bus * every * k, bus + bike) for k in range(8)]
    p = [t for k, t in enumerate(p) if t > every * k and F(bus, 60) * (t - every * k) == 60 - F(bike, 60) * t > 0]
    g = {b - a for a, b in zip(p, p[1:])}; assert len(p) > 3 and len(g) == 1
    return g.pop()


ans = gap(10, 40, 10); assert ans == choices[correct_index] == 8
said("question", "every ten minutes", "at forty kilometers per hour", "at ten kilometers per hour")
sp, close = F(40 * 10, 60), 40 + 10; assert sp == F(20, 3) == F(40, 6)
said("sol1-space", f"ten minutes is {w(F(10,60))} of an hour", "one sixth of forty is forty over six, or twenty over three kilometers")
h = sp / close; assert h == F(20, 150) == F(2, 15)
said("sol1-close", "the next bus is twenty over three kilometers away", f"forty plus ten: {w(close)} kilometers", f"is twenty over {w(150)}. that's {w(h)} of an hour", f"{w(F(1,15))} of sixty minutes is {w(F(60,15))} minutes",
     f"{w(ans)} minutes! choice {'abcde'[correct_index]}"); assert h * 60 == ans
n, k = 120 // 10, 2 * 10 / sp; assert k == 3 and F(120) / (n + k) == ans
said("sol2", f"in {w(120)} minutes, that's {w(n)} buses", f"two times ten: {w(20)} kilometers", f"{w(k)} spaces make {w(k*sp)}. she meets {w(k)} more", f"{w(n)} plus {w(k)} is {w(n+k)} buses", f"one every {w(ans)} minutes")
# traps
assert sp / 40 * 60 == choices[2] == 10 and 60 // 10 == choices[0] == 6 and min(choices[3:]) > 10 > ans
assert sp / (40 - 10) * 60 > 10  # riding away: longer than ten
said("traps", "choice c, ten", "only the bus speed, forty", "choice d, twelve, and choice e, fifteen", f"choice a, {w(6)}, is how many buses", f"{w(F(6,60))} of an hour, they close only {w(F(6,60)*close)} kilometers", "more than six"); assert sp > 6
# variant
v = gap(12, 30, 10); assert v == 9 and v not in choices
sp, close = F(30 * 12, 60), 30 + 10; h = sp / close
said("variant", "every twelve minutes and drive at thirty", "at ten kilometers per hour")
said("variant-answer", f"is {w(F(12,60))} of an hour. {w(F(12,60))} of thirty is {w(sp)}, so", f"thirty plus ten: {w(close)} kilometers", f"{w(sp)} over {w(close)} is {w(h)} of an hour. {w(F(1,20))} of an hour is {w(3)} minutes",
     f"{w(v)} minutes!", f"in {w(v)} minutes, the bus drives {w(F(30*9,60))} kilometers. she rides {w(F(10*9,60))}. {w(F(40*9,60))} in all")
print("all checks pass: 8, variant 9")
