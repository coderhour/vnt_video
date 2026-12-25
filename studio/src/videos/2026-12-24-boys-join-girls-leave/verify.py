"""Verify 2026-12-24-boys-join-girls-leave (amc_practice_amc8_mixed_template:c1-158). Run: python3 verify.py
say(...) builds each spoken number from computed values and requires that exact text in the narration captions."""
import json, os, re, subprocess, sys
from math import gcd, lcm
ROOT = "/home/brad/code/vnt_video"
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_mixed_template:c1-158"],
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


assert choices == [21, 25, 28, 31, 35]


def solve(r0, r1, cap):
    """all (boys, girls, joined) with boys:girls = r0, joined > 0, 2 * joined girls leave, then ratio r1, start total < cap"""
    return [(b, g, x) for b in range(1, cap) for g in range(1, cap - b) if b * r0[1] == g * r0[0]
            for x in range(1, g) if g - 2 * x > 0 and (b + x) * r1[1] == (g - 2 * x) * r1[0]]


sols = solve((3, 4), (3, 2), 50)
assert sols == [(12, 16, 3)]
b, g, x = sols[0]
b1, g1 = b + x, g - 2 * x
ans = b1 + g1
k = b // 3
assert ans == 25 == choices[q["correct_index"]]
# solution 1: 2(3k + x) = 3(4k - 2x)  ->  6k + 2x = 12k - 6x  ->  8x = 6k  ->  4x = 3k
for kk in range(1, 60):
    for xx in range(1, 60):
        s = 2 * (3 * kk + xx) == 3 * (4 * kk - 2 * xx)
        assert s == (6 * kk + 2 * xx == 12 * kk - 6 * xx) == (8 * xx == 6 * kk) == (4 * xx == 3 * kk)
        assert not s or kk % 4 == 0
say(f"Could k be 8? 7 times 8 is {7 * 8} students, and that's not under 50. So k is {k}.")
say(f"Then 4x is {3 * k}, so x is {x}. {x} boys joined, and {2 * x} girls left.")
say(f"{b} boys plus {x} is {b1}. {g} girls minus {2 * x} is {g1}. And {b1} to {g1} is 3 to 2.")
say(f"{b1} boys plus {g1} girls.")
say(f"{ans} students! Choice {'ABCDE'[q['correct_index']]}.")
# solution 2: a boy is 2 points, a girl 1
y = g1 // 2
assert 2 * b + g == 2 * b1 + g1 == 10 * k == 8 * y and 5 * k == 4 * y
say(f"give {2 * 3}k plus 4k: {2 * 3 + 4}k points.")
say(f"make {2 * 3}y plus 2y: {2 * 3 + 2}y points.")
assert gcd(4, 5) == 1 and [kk for kk in range(1, 50) if 7 * kk < 50 and 5 * kk % 4 == 0] == [k]
say(f"Under 50 students, k is {k}. So 4y is {5 * k}, and y is {y}. 3y plus 2y is 5 fives: {5 * y} again!")
# traps
assert [c for c in choices if c % 5] == [21, 28, 31]
trap("A", 21); trap("C", b + g); trap("D", b1 + g)
say(f"adds the {b1} boys now to the {g} girls from before.")
B35, G35 = 35 // 5 * 3, 35 // 5 * 2
trap("E", B35 + G35)
say("is 21 boys and 14 girls: 56 points. But the start gives 10k, a multiple of 10.")
assert (B35, G35, 2 * B35 + G35) == (21, 14, 56) and 56 % 10
# variant: 3:5, then equal, fewer than 40
vs = solve((3, 5), (1, 1), 40)
assert vs == [(9, 15, 2)]
vb, vg, vx = vs[0]
vk, vy = vb // 3, vb + vx
assert 2 * vb + vg == 11 * vk == 3 * vy and vy == vg - 2 * vx
say(f"At first, {2 * 3}k plus 5k is {2 * 3 + 5}k points.")
assert gcd(3, 11) == 1 and 3 + 5 == 8 and [kk for kk in range(1, 40) if 8 * kk < 40 and 11 * kk % 3 == 0] == [vk]
say(f"3 doesn't go into 11, so it goes into k. Could k be 6? 8 times 6 is {8 * 6}, too many. So k is {vk}.")
say(f"That's {11 * vk} points, so y is {vy}. {vy} boys plus {vy} girls makes")
say(f"{2 * vy} kids!")
vans = 2 * vy
assert vans == 22 and vans not in choices

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
