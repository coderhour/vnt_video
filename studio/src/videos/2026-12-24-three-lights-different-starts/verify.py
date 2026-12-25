"""Verify 2026-12-24-three-lights-different-starts (amc_practice_amc8_number_theory_template:c1-380). Run: python3 verify.py
say(...) builds each spoken number from computed values and requires that exact text in the narration captions."""
import json, os, re, subprocess, sys
from math import gcd, lcm
ROOT = "/home/brad/code/vnt_video"
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_number_theory_template:c1-380"],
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


assert choices == [5, 41, 149, 252, 401]


def on(light, t):
    s, w = light
    return t >= s and (t - s) % w == 0


def meets(lights, upto):
    return [t for t in range(upto + 1) if all(on(l, t) for l in lights)]


def first(light, n):
    return [light[0] + i * light[1] for i in range(n)]


A, B, C = (2, 7), (5, 9), (1, 4)
M = meets((A, B, C), 1000)
ans = M[0]
assert ans == 149 == choices[q["correct_index"]]
j = lambda xs: ", ".join(map(str, xs))
say(f"Light A blinks at {j(first(A, 3))}, and so on.")
# solution 1: B and C
say(f"Light B blinks at {j(first(B, 3))}. Light C blinks at {j(first(C, 3))}. They share 5.")
BC = meets((B, C), ans)
assert BC == [5, 41, 77, 113, 149] and gcd(9, 4) == 1 and lcm(9, 4) == 36
say(f"So the shortest wait is 9 times 4, {lcm(9, 4)} seconds.")
r = [t - 2 for t in BC]
assert [v % 7 == 0 for v in r] == [False] * 4 + [True]
say(f"{BC[0]} leaves {r[0]}. No. Add 36: {BC[1]} leaves {r[1]}. No.")
say(f"{BC[2]} leaves {r[2]}. No. {BC[3]} leaves {r[3]}. No.")
say(f"Add 36 once more, and take away 2: {r[4]}. That's 7 times {r[4] // 7}. Yes!")
say(f"{ans} seconds! Choice {'ABCDE'[q['correct_index']]}.")
# solution 2: A and B
AB = meets((A, B), ans)
assert AB == [23, 86, 149] and gcd(7, 9) == 1 and lcm(7, 9) == 63
say(f"Light A: {j(first(A, 4))}. Light B: {j(first(B, 3))}. They meet at {AB[0]}.")
say("so they meet every 63 seconds after that.")
s = [t - 1 for t in AB]
assert [v % 4 == 0 for v in s] == [False, False, True]
say(f"{AB[0]} leaves {s[0]}. No. Add 63: {AB[1]} leaves {s[1]}. No.")
say(f"Add 63 again: {AB[2]} leaves {s[2]}, 4 times {s[2] // 4}. It matches!")
assert len(AB) < len(BC)
# traps
trap("A", BC[0]); trap("B", BC[1]); trap("D", 7 * 9 * 4); trap("E", M[1])
assert first(A, 2) == [2, 9] and first(A, 7)[5:] == [37, 44] and 37 < 41 < 44
say("Light A blinks at 37 and 44")
assert M[1] - M[0] == 252 == lcm(7, 9, 4) == meets(((0, 7), (0, 9), (0, 4)), 300)[1]
say(f"{M[0]} plus {M[1] - M[0]}. Not the first!")
say("That's the next meeting if all 3 start at 0.")
# variant
VA, VB, VC = (4, 5), (3, 8), (2, 3)
vans = meets((VA, VB, VC), 500)[0]
assert vans == 59 and vans not in choices
say(f"Light B: {j(first(VB, 3))}. Light A: {j(first(VA, 4))}. They meet at 19.")
V = meets((VA, VB), vans)
assert V == [19, 59] and lcm(5, 8) == 40 and gcd(5, 8) == 1
say("so they meet every 40 seconds after that.")
say(f"{V[0]} leaves {V[0] - 2}, and 3 doesn't go into it.")
assert (V[0] - 2) % 3 and (V[1] - 2) % 3 == 0
say(f"Add 40, and take away 2: {V[1] - 2}. That's 3 times {(V[1] - 2) // 3}.")
say(f"{vans} seconds!")

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
