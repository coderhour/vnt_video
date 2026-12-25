"""Checks for 2026-12-24-brother-bikes-back-home (amc_practice_amc8_mixed_template:c1-097). Every spoken number is computed, then looked up in narration.json."""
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


choices, correct_index = [45, 50, 60, 75, 90], 2
BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mixed_template.json")
if BANK.exists():  # the typed choices are the bank's, in its order
    def find(x):
        if isinstance(x, dict): return x if x.get("id") == "c1-097" else next((r for v in x.values() if (r := find(v))), None)
        if isinstance(x, list): return next((r for v in x if (r := find(v))), None)
    q = find(json.load(open(BANK))); assert [int(c.strip("\\()")) for c in q["choices"]] == choices and q["correct_index"] == correct_index
said("question", ", ".join(w(c) for c in choices[:-1]) + ", or " + w(choices[-1]))

def run(walk, bike, start):
    """Simulate minute by minute. Returns (catch minute, catch miles, home minute)."""
    t = 0; pb = F(0); back = False; catch = None
    while True:
        pw = F(walk * t, 60)
        if t > start and not back and pb == pw: back, catch = True, (t, pw)
        if back and pb == 0: return *catch, t
        assert t < 600
        if t >= start: pb += F(-bike if back else bike, 60)
        t += 1


c, m, ans = run(4, 12, 30)
assert (c, m) == (45, 3) and ans == choices[correct_index] == 60
said("question", "four miles per hour", "thirty minutes later", "twelve miles per hour")
gap, gain = F(4, 2), 12 - 4; chase = gap / gain; assert chase * 60 == c - 30
said("sol1-catch", f"half of four is {w(gap)}, so ivy gets {w(gap)} miles ahead", f"gains {w(gain)} miles every hour", f"{w(gap)} over {w(gain)} is {w(chase)} of an hour, which is {w(chase*60)} minutes",
     f"{w(chase)} of twelve, so {w(chase*12)} miles", f"walked {w(c)} minutes, {w(F(c,60))} of an hour", f"{w(F(c,60))} of four is {w(F(c,60)*4)} miles")
said("sol1-back", f"those {w(m)} miles", f"that's {w(ans-c)} minutes again", f"thirty plus {w(c-30)} plus {w(ans-c)}", f"{w(ans)} minutes!")
r = F(12, 4); part = F(30) / (r - 1); assert part == 15 and (r + 1) * part == ans
said("sol2", f"twelve is {w(r)} times four", f"into {w(r)} equal parts", f"other {w(r-1)} parts are her head start", f"one part is {w(part)} minutes", f"that's {w(r+1)} parts of {w(part)} minutes: {w(ans)}")
# traps
still = gap / 12 * 60
tr = [c, 30 + 2 * still, 30 + (c-30) + 2*(ans-c), ans + 30]; assert tr == [choices[i] for i in (0, 1, 3, 4)]
said("traps", f"{w(tr[0])} is when he catches", f"{w(tr[1])}? that's", f"takes {w(still)} minutes. thirty plus {w(still)} plus {w(still)} is {w(tr[1])}", f"{w(tr[2])}? that's", f"twice as long, {w(2*(ans-c))} minutes",
     f"same {w(ans-c)} minutes", f"{w(tr[3])}? that's {w(ans)} plus thirty")
# variant
c, m, v = run(4, 10, 15); assert (c, v) == (25, 35) and v not in choices
g, k = F(4 * 15, 60), 10 - 4
said("variant", "four miles per hour", "fifteen minutes later", "ten miles per hour")
assert g / k == F(1, 6)  # spoken "a sixth" (TTS hears "one sixth" as "1/6")
said("variant-answer", f"is {w(F(15,60))} of an hour, so ivy gets {w(g)} mile ahead", f"ten minus four, {w(k)} miles", f"takes a sixth of an hour: {w(c-15)} minutes", f"fifteen plus {w(c-15)} plus {w(v-c)}", f"{w(v)} minutes!")
print("all checks pass: 60, variant 35")
