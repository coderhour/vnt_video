# Merge into .claude/skills/math-formula/challenges_verify.py.
def v_cut_and_rearrange():
    from fractions import Fraction as F
    # path 2 wide around any rectangle with perimeter 50: always the same area
    areas = {(F(w, 4) + 4) * (25 - F(w, 4) + 4) - F(w, 4) * (25 - F(w, 4)) for w in range(1, 100)}
    assert len(areas) == 1
    # short: square of side 10, A(0,0) B(10,0) C(10,10) D(0,10), lines AN, BP, CQ, DM
    lines = [((0, 0), (10, 5)), ((10, 0), (5, 10)), ((10, 10), (0, 5)), ((0, 10), (5, 0))]

    def meet(l, m):
        (x1, y1), (x2, y2) = l
        (x3, y3), (x4, y4) = m
        t = F((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3), (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3))
        return x1 + t * (x2 - x1), y1 + t * (y2 - y1)
    p = [meet(lines[i], lines[(i + 1) % 4]) for i in range(4)]
    area = abs(sum(p[i][0] * p[(i + 1) % 4][1] - p[(i + 1) % 4][0] * p[i][1] for i in range(4))) / 2
    return areas.pop(), area / 100
