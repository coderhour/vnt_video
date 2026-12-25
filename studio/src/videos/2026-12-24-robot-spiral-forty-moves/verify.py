"""Verify 2026-12-24-robot-spiral-forty-moves (amc_practice_amc8_arithmetic_template:c1-914). Run: python3 verify.py
say(...) builds each spoken number from computed values and requires that exact text in the narration captions."""
import json, os, re, subprocess, sys
from math import gcd, lcm
ROOT = "/home/brad/code/vnt_video"
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_arithmetic_template:c1-914"],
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


assert choices == [0, 10, 20, 40, 200]
DIRS = [(0, 1), (1, 0), (0, -1), (-1, 0)]  # N E S W: the prompt's order, a right turn every time


def walk(n):
    x = y = 0
    P = [(0, 0)]
    for m in range(1, n + 1):
        dx, dy = DIRS[(m - 1) % 4]
        x, y = x + dx * m, y + dy * m
        P.append((x, y))
    return P


P = walk(40)
ans = -P[40][0]
assert ans == 20 == choices[q["correct_index"]]
E = [m for m in range(1, 41) if m % 4 == 2]
Wm = [m for m in range(1, 41) if m % 4 == 0]
# solution 1
say(f"The east moves are {E[0]}, {E[1]}, {E[2]}, and so on. The west moves are {Wm[0]}, {Wm[1]}, {Wm[2]}, and so on.")
gains = {w - e for e, w in zip(E, Wm)}
assert gains == {2} and len(E) == len(Wm)
say(f"{E[0]} east, then {Wm[0]} west. That leaves the robot {Wm[0] - E[0]} units west.")
assert -P[4][0] == 2 and -P[8][0] == 4
say(f"{E[1]} east, then {Wm[1]} west. Two more units west!")
say(f"40 divided by 4 is {len(E)}")
say(f"Move 40 goes west, so the last pair is complete: {E[-1]} east, then {Wm[-1]} west.")
say(f"{len(E)} pairs, 2 units west each.")
say(f"{ans} units! Choice {'ABCDE'[q['correct_index']]}.")
# solution 2
say(f"East: {E[0]}, {E[1]}, {E[2]}, all the way up to {E[-1]}. That's {len(E)} moves.")
assert {E[i] + E[-1 - i] for i in range(5)} == {40} and {Wm[i] + Wm[-1 - i] for i in range(5)} == {44}
say(f"{E[0]} plus {E[-1]} is {E[0] + E[-1]}. {E[1]} plus {E[-2]} is {E[1] + E[-2]} too.")
say(f"{len(E)} moves make {len(E) // 2} of those matches. 5 forties are {sum(E)} units east.")
say(f"West: {Wm[0]}, {Wm[1]}, {Wm[2]}, up to {Wm[-1]}. Each match makes {Wm[0] + Wm[-1]}, and 5 of those are {sum(Wm)}.")
say(f"{sum(Wm)} west, minus {sum(E)} east, is {sum(Wm) - sum(E)} west.")
# traps
trap("A", 0); trap("B", len(E)); trap("D", Wm[-1]); trap("E", sum(E))
assert all(-P[4 * k + 4][0] - -P[4 * k][0] == 2 for k in range(10))  # each loop ends 2 farther west
say(f"Just before it, the robot was {P[39][0]} units EAST.")
say(f"is what you'd get from the east moves alone. The west moves add up to {sum(Wm)}.")
# variant: 30 moves, how far east
V = walk(30)
vans = V[30][0]
assert vans == 16 and vans not in choices
assert DIRS[27 % 4] == (-1, 0) and DIRS[28 % 4] == (0, 1) and DIRS[29 % 4] == (1, 0)
say(f"there are {28 // 4} full pairs. 7 times 2 puts the robot {-V[28][0]} units west.")
say(f"the last move goes 30 units east. 30 minus {-V[28][0]} leaves it east by")
say(f"{vans} units!")

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
