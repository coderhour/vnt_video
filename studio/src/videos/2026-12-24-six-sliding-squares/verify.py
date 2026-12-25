"""Verify amc_practice_amc8_geometry_template:c1-271: six 5x5 squares, each shifted (2,1); area of the union."""

import json, os
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def say(n):
    n = int(n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    return _1[n // 100] + " hundred" + (" " + say(n % 100) if n % 100 else "")
SC = {s["id"]: " ".join(s["lines"]) for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
def spoken(scene, phrase):  # the narration really says this derived phrase
    assert phrase.lower() in SC[scene].lower(), (scene, phrase)
BEFORE = " ".join(SC[k] for k in ("intro", "asked", "try1")).lower()

CH, IDX = [70, 78, 90, 96, 150], 2
sq = lambda s, dx, dy, i: {(i * dx + a, i * dy + b) for a in range(s) for b in range(s)}
def run(n, s, dx, dy):
    seen, new, prev = set(), [], []
    Q = [sq(s, dx, dy, i) for i in range(n)]
    for i, q in enumerate(Q):
        new.append(len(q - seen))
        if i:
            prev.append(len(q & Q[i - 1])); assert q & seen == q & Q[i - 1]  # older overlaps lie inside the overlap with the square before
        seen |= q
    return Q, seen, new, prev
Q, U, new, ov = run(6, 5, 2, 1)
assert len(U) == 90 == CH[IDX] and new == [25] + [13] * 5 and ov == [12] * 5 == [(5 - 2) * (5 - 1)] * 5
o = Q[1] & Q[0]; assert len({x for x, _ in o}) == 3 and len({y for _, y in o}) == 4
assert len(Q[2] & Q[0]) == 3 and Q[2] & Q[0] < Q[2] & Q[1] and not Q[3] & Q[0]
assert 5 * 13 == 65 and 25 + 65 == 90
# box minus gaps
X = {x for x, _ in U}; Y = {y for _, y in U}; assert (len(X), len(Y)) == (15, 10) == (5 + 5 * 2, 5 + 5 * 1)
col = {x: sorted(y for a, y in U if a == x) for x in X}
assert all(v[-1] - v[0] + 1 == len(v) for v in col.values())
top = [9 - col[x][-1] for x in range(15)]; bot = [col[x][0] for x in range(15)]
assert top == [5, 5, 4, 4, 3, 3, 2, 2, 1, 1] + [0] * 5 and bot == top[::-1] and sum(top) == sum(bot) == 30 == 2 * (5 + 4 + 3 + 2 + 1)
assert 15 * 10 == 150 and 150 - 60 == 90
# traps
assert 6 * 25 == 150 == CH[4] and 150 - 6 * 12 == 78 == CH[1] and 25 + 5 * (25 - 16) == 70 == CH[0]
assert 25 + 5 * 14 < CH[3]  # 96 needs more than 14 new per square
# off-scale figure before the reveal: drawn slides 2.4 right, 1.2 up
dr = 25 + 5 * (25 - (5 - 2.4) * (5 - 1.2)); assert min(CH, key=lambda c: abs(c - dr)) == 96
assert 0 < 5 - 2 * 2.4 and 5 - 3 * 2.4 < 0  # same overlaps as the real figure
# variant
Q2, U2, new2, ov2 = run(8, 6, 1, 2)
assert len(U2) == 148 == 36 + 7 * 16 and new2[1:] == [16] * 7 and ov2 == [20] * 7 and 7 * 16 == 112
dv = 36 + 7 * (36 - (6 - 1.3) * (6 - 2.6)); assert round(dv) != 148 and dv > 170
spoken("question", ", ".join(map(say, CH[:4])) + ", or " + "one hundred fifty")
spoken("sol1-new", f"twenty-five minus twelve: {say(new[1])}"); spoken("sol1-answer", say(len(U)) + " square units"); spoken("variant-answer", say(len(U2)) + " square units")
assert "ninety" not in BEFORE + (SC["sol1-overlap"] + SC["sol1-new"]).lower() and "forty-eight" not in (SC["variant"] + SC["try2"]).lower()
print("union", len(U), new, "| variant", len(U2), "| OK")
