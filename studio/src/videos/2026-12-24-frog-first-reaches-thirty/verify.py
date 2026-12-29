"""Verify 2026-12-24-frog-first-reaches-thirty (amc_practice_amc8_mock_test_template:c2-749). Run: python3 verify.py
say(...) builds each spoken number from computed values and requires that exact text in the narration captions."""
import json, os, re, subprocess, sys
from math import gcd, lcm
ROOT = "/home/brad/code/vnt_video"
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_mock_test_template:c2-749"],
                              capture_output=True, text=True, cwd=ROOT).stdout)
choices = [int(re.sub(r"\D", "", c)) for c in q["choices"]]
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAPS = [N["captions"].get(l) or tts.caption(l, True) for s in N["scenes"] for l in s["lines"]]


def say(text):
    assert any(text in c for c in CAPS), "not in the narration: " + text


def trap(letter, value):
    """the bank choice at `letter` is `value`, and the trap line names that pair"""
    assert choices["ABCDE".index(letter)] == value
    assert any(c.startswith(f"Choice {letter}, {value}, ") for c in CAPS), (letter, value)


assert choices == [30, 58, 59, 60, 61]
L = [0]
for n in range(1, 201):
    L.append(L[-1] + (n if n % 2 else -n))  # L[n] = spot after jump n
ans = L.index(30)
assert ans == 59 == choices[q["correct_index"]] and L.count(30) == 1
m = lambda v: str(v).replace("-", "\u2212")
say(f"Jump 1: right 1, to {L[1]}. Jump 2: left 2, to {m(L[2])}.")
say(f"Jump 3: right 3, to {L[3]}. Jump 4: left 4, to {m(L[4])}.")
say(f"Jump 5 lands on {L[5]}. Jump 6 lands on {m(L[6])}.")
# solution 1: even jumps at minus half the jump number, odd jumps at (n + 1) / 2
assert all(L[n] == -n / 2 < 0 for n in range(2, 201, 2))
assert all(L[n] == (n + 1) / 2 > 0 for n in range(1, 201, 2))
assert all(L[n + 2] - L[n] == 1 for n in range(1, 199, 2))
say(f"jump 1 lands on {L[1]}, jump 3 on {L[3]}, jump 5 on {L[5]}.")
say(f"Jump 5: half of {5 + 1} is {L[5]}.")
say(f"Double it to get {2 * 30}, then take away 1.")
assert 2 * 30 - 1 == ans
say(f"{ans} jumps! Choice {'ABCDE'[q['correct_index']]}.")
# solution 2: jump 1, then pairs (left even, right odd)
assert all(-n + (n + 1) == 1 for n in range(2, 200, 2))
steps = 30 - L[1]
say(f"From {L[1]} to 30 is {steps} steps, so the frog needs {steps} pairs.")
say(f"That's {2 * steps} jumps. Add back the first one: {2 * steps + 1} again!")
# traps
trap("A", 30); trap("B", ans - 1); trap("D", 2 * 30); trap("E", ans + 2)
say(f"Jump 30 lands on {m(L[30])}.")
say(f"The frog is way over at {m(L[58])}.")
assert L[60] == -30
say("jump 60 lands on MINUS 30.")
say(f"Choice E, 61, lands on {L[61]}. The frog was already at 30, {61 - ans} jumps before.")
# variant
vans = L.index(-24)
assert vans == 48 == 2 * 24 and L.count(-24) == 1 and vans not in choices
say(f"{vans} jumps!")
say(f"And jump {vans - 1}? It lands on plus {L[vans - 1]}.")

# figures before a pause are off-scale: reading the flag's spot (or 2x, 2x - 1) off the picture never gets near the answer
SRC = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
figs = re.findall(r"const F_(?!TH)\w+: Cfg = \{ cx: (\d+), y: \d+, ppu: (\d+),.*?far: \{ v: (-?\d+), x: (\d+) \}", SRC)
assert len(figs) == 5
for cx, ppu, v, x in figs:
    r = abs(int(x) - int(cx)) / int(ppu)
    target = ans if v == "30" else vans
    for k in (r, 2 * r, 2 * r - 1):
        assert abs(k - target) > 10 and min(choices, key=lambda c: abs(c - k)) != ans, (cx, v, k)

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
