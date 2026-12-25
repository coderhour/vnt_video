"""2026-12-24-two-square-frames: area covered by two frames = 120 (C). Variant (12 outside, 3 wide, moved 5): 198."""
import json, os, subprocess
from math import pi, sqrt, hypot, isclose
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../.."))
def bank(qid):
    q = json.loads(subprocess.run(["python3", ROOT + "/.claude/skills/math-explainer/scripts/pick_question.py", "--show", qid],
                                  capture_output=True, text=True, cwd=ROOT, check=True).stdout)
    val = lambda c: eval(c.replace(r"\(", "").replace(r"\)", "").replace(r"\pi", "*pi"))
    return [val(c) for c in q["choices"]], q["correct_index"]
eq = lambda a, b, t=1e-9: abs(a - b) < t
CH, ci = bank("amc_practice_amc8_geometry_template:c1-268")
def frames(L, w, s):
    """Unit cells of the two frames, their outer squares and holes."""
    sq = lambda a, b: {(x, y) for x in range(a, b) for y in range(a, b)}
    O1, H1, O2, H2 = sq(0, L), sq(w, L - w), sq(s, s + L), sq(s + w, s + L - w)
    return O1, H1, O2, H2, O1 - H1, O2 - H2
def blocks(cells):
    """Connected pieces."""
    left, out = set(cells), []
    while left:
        st, piece = [left.pop()], set()
        while st:
            x, y = st.pop(); piece.add((x, y))
            for n in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if n in left: left.remove(n); st.append(n)
        out.append(piece)
    return out
O1, H1, O2, H2, A, B = frames(10, 2, 4)
assert len(A | B) == 120 == CH[ci] and ci == 2
assert (len(O1), len(H1), len(A), len(A) + len(B)) == (100, 36, 64, 128) and 10 - 2 - 2 == 6
S = blocks(A & B)
box = lambda p: (min(x for x, _ in p), max(x for x, _ in p) + 1, min(y for _, y in p), max(y for _, y in p) + 1)
assert sorted(map(box, S)) == [(4, 6, 8, 10), (8, 10, 4, 6)]    # left of 2nd x top of 1st; right of 1st x bottom of 2nd
assert all(c in H2 or c not in O2 for c in A - B) and all(c in H1 or c not in O1 for c in B - A)
# solution 2
assert len(O1 & O2) == 36 == (10 - 4) ** 2 and len(O1 | O2) == 164
W = (O1 | O2) - A - B
assert len(H1 & O2) == 16 and sorted(map(len, blocks(W))) == [4, 20, 20] and len(H1 & H2) == 4 and len(W) == 44 and 164 - 44 == 120
# traps
assert CH[4] == len(A) + len(B) and CH[3] == 128 - 4 and CH[1] == 128 - 2 * 8 and 128 - CH[0] == 24
# variant
O1, H1, O2, H2, A, B = frames(12, 3, 5)
assert (len(H1), len(A), len(A) + len(B)) == (36, 108, 216) and [len(p) for p in blocks(A & B)] == [9, 9]
assert len(A | B) == 216 - 18 == 198
# brief, Figure Q (px): off scale, same crossings; no label used as a ruler lands nearest the answer
L, w, s = 400, 56, 130
assert w <= s and s + w <= L - w
px = 2 * (L * L - (L - 2 * w) ** 2) - 2 * w * w
assert all(min(CH, key=lambda c: abs(c - px / u ** 2)) != 120 for u in (L / 10, w / 2, s / 4))
assert all(abs(px / u ** 2 - 198) > 10 for u in (L / 12, w / 3, s / 5))
print("ok: 120 (C); variant 198")
