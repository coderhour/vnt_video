# Merge into .claude/skills/math-formula/challenges_verify.py.
def v_pick_an_easy_number():
    from fractions import Fraction as F
    first = {F(r, r + b) for r in range(4, 200, 4) for b in range(1, 200) if r - r // 4 == b + r // 4}
    # square of side s = 24, cut at w: perimeters 2(s + w) and 2(2s - w) in the ratio 5 to 7
    s = 24
    small = {F(s * w, s * s) for w in range(1, s // 2 + 1) if 7 * (s + w) == 5 * (2 * s - w)}
    assert len(first) == len(small) == 1
    return first.pop(), small.pop()
