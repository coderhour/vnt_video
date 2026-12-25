"""Verify 2026-12-24-three-bucket-pours-equal (amc_practice_amc8_arithmetic_template:c1-965). Run: python3 verify.py
say(...) builds each spoken number from computed values and requires that exact text in the narration captions."""
import json, os, re, subprocess, sys
from math import gcd, lcm
ROOT = "/home/brad/code/vnt_video"
sys.path.insert(0, ROOT + "/.claude/skills/math-explainer/scripts")
import tts
q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show", "amc_practice_amc8_arithmetic_template:c1-965"],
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


from fractions import Fraction as F
assert choices == [20, 25, 30, 40, 45]


def pour(a, b, c, f1, f2, f3):
    S = [(a, b, c)]
    t = a * f1; a, b = a - t, b + t; S.append((a, b, c))
    t = b * f2; b, c = b - t, c + t; S.append((a, b, c))
    t = c * f3; c, a = c - t, a + t; S.append((a, b, c))
    return S


def starts(end, fr):
    """every whole-number start (a, b, c) that ends with `end` in each bucket (water is conserved)"""
    T = 3 * end
    return [(a, b, T - a - b) for a in range(T + 1) for b in range(T + 1 - a)
            if pour(F(a), F(b), F(T - a - b), *fr)[3] == (end, end, end)]


fr = (F(1, 2), F(1, 3), F(1, 4))
# the three pours are an invertible linear map, so one start is the only one
sols = starts(30, fr)
assert sols == [(40, 25, 25)]
S = pour(*map(F, sols[0]), *fr)
S0, S1, S2, S3 = [tuple(map(int, s)) for s in S]
ans = S0[0]
assert ans == 40 == choices[q["correct_index"]]
# solution 1, undoing
p3, p2, p1 = S2[2] - S3[2], S1[1] - S2[1], S0[0] - S1[0]
assert (p3, p2, p1) == (30 // 3, 30 // 2, 20)
say(f"3 equal parts make 30, so 1 part is {p3}. {p3} liters went from bucket C to bucket A.")
say(f"Before that pour, bucket C had {S2[2]}, bucket A had {S2[0]}, and bucket B had {S2[1]}.")
say(f"2 equal parts make 30, so 1 part is {p2}. {p2} liters went from bucket B to bucket C.")
say(f"Bucket B had {S1[1]}, and bucket C had {S1[2]}. Bucket A still had {S1[0]}.")
say(f"{S1[0]} liters stayed, so the other half was {p1} too.")
say(f"{ans} liters! Choice {'ABCDE'[q['correct_index']]}.")
say(f"Bucket B gives back {p1}, so it started with {S0[1]}, and so did bucket C.")
assert S0[1] == S0[2]
say(f"{S0[0]} plus {S0[1]} plus {S0[2]} is {sum(S0)}. 3 buckets of 30: {3 * 30} too.")
# solution 2
say(f"So the 1/4 it gave to bucket A was {p3} liters.")
say(f"bucket A had 30 minus {p3}, {30 - p3} liters.")
assert 2 * (30 - p3) == ans
# traps
trap("A", S2[0]); trap("B", S0[1]); trap("C", sum(S0) // 3); trap("E", S1[1])
say(f"That pour took 1/4 of the bigger amount, {S2[2]}.")
# variant
vf = (F(1, 3), F(1, 4), F(1, 5))
vs = starts(24, vf)
assert vs == [(27, 23, 22)]
vans = vs[0][0]
V = [tuple(map(int, s)) for s in pour(*map(F, vs[0]), *vf)]
say(f"Bucket C kept 4/5, 24 liters. So 1/5 is {V[2][2] - V[3][2]} liters")
say(f"bucket A had 24 minus {V[2][2] - V[3][2]}, {V[2][0]} liters.")
say(f"That's the 2/3 it kept after the first pour. So 1/3 is {V[0][0] - V[1][0]} liters.")
say(f"{V[1][0]} plus {V[0][0] - V[1][0]}.")
say(f"{vans} liters!")
assert vans == 27 and vans not in choices

print("answer", ans, "(choice", "ABCDE"[q["correct_index"]] + ")", "variant", vans, "- all checks pass")
