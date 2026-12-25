"""Verify amc_practice_amc8_mock_test_template:c2-513: two quarter circles (centers A, C) in a square of side 4; area inside both."""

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

from math import pi, isclose, sqrt
CH, IDX = [16 - 4 * pi, 4 * pi - 8, 8 * pi - 16, 8 * pi, 16 * pi - 16], 2
near = lambda x: min(range(5), key=lambda i: abs(CH[i] - x))
# grid count: A = (0,0), B = (4,0), C = (4,4), D = (0,4)
N = 800; cnt = {0: 0, 1: 0, 2: 0}; far = 0; onlyA = 0
for i in range(N):
    for j in range(N):
        x, y = 4 * (i + .5) / N, 4 * (j + .5) / N
        a, c = x * x + y * y <= 16, (4 - x) ** 2 + (4 - y) ** 2 <= 16
        cnt[a + c] += 1
        far += a and x + y >= 4; onlyA += c and not a
u = 16 / N / N
leaf = cnt[2] * u
assert cnt[0] == 0 and abs(leaf - CH[IDX]) < .02 and near(leaf) == IDX   # no gaps, leaf twice
assert isclose(4 * pi + 4 * pi, 16 + CH[IDX]) and 4 * 4 * pi / 4 == 4 * pi
assert abs(far * u - (4 * pi - 8)) < .02 and isclose(4 * pi - 4 * 4 / 2, CH[1]) and isclose(2 * CH[1], CH[IDX])  # half leaf on C's side
assert abs(onlyA * u - CH[0]) < .02  # the white corner near C
assert round(8 * pi) == 25 and round(CH[IDX]) == 9 and 8 * pi > 16
assert isclose(CH[4], 2 * (16 * pi / 2) - 16)  # two half circles
# choices as spoken
f = lambda a, b: f"{a} minus {b}"
spoken("question", "Choice A: " + f("sixteen", "four pi") + ". Choice B: " + f("four pi", "eight")); spoken("question", "Choice C: " + f("eight pi", "sixteen") + ". Choice D: eight pi. Choice E: " + f("sixteen pi", "sixteen"))
# the figure cannot be drawn off-scale: a stretch keeps leaf : square
assert isclose(CH[IDX] / 16, pi / 2 - 1)
# variant: side 10, quarter circle at A and triangle BCD (the half of the square with x + y >= 10)
M = 800; c2 = {0: 0, 1: 0, 2: 0}
for i in range(M):
    for j in range(M):
        x, y = 10 * (i + .5) / M, 10 * (j + .5) / M
        c2[(x * x + y * y <= 100) + (x + y >= 10)] += 1
ov = c2[2] * 100 / M / M
assert c2[0] == 0 and abs(ov - (25 * pi - 50)) < .1 and 10 * 10 / 2 == 50 and 50 - 100 == -50 and 100 / 4 == 25
spoken("variant-answer", f"{say(25)} pi minus {say(50)} square units"); spoken("sol1-answer", "eight pi minus sixteen square units")
assert "eight pi" not in BEFORE + (SC["sol1-areas"] + SC["sol1-cover"]).lower() and "twenty-five" not in (SC["variant"] + SC["try2"]).lower()
print("leaf", round(leaf, 3), "=", round(CH[IDX], 3), "| variant", round(ov, 2), "=", round(25 * pi - 50, 2), "| OK")
