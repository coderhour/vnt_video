"""Checks every number in the video. Exact big integers for the first 26 terms, remainders for the rest."""
import json
from pathlib import Path

N = 2026


def rems(m, n):
    r = [1 % m, 2 % m]
    while len(r) < n:
        r.append((r[-1] * r[-2] + 1) % m)
    return r


def hits(m, n):
    return [i + 1 for i, r in enumerate(rems(m, n)) if r == 0]


# real terms, no remainder shortcut
a = [1, 2]
while len(a) < 30:
    a.append(a[-1] * a[-2] + 1)
assert a[:9] == [1, 2, 3, 7, 22, 155, 3411, 528706, 1803416167]
assert a[29] >= 10 ** 200_000  # hook: number 30 has over 200,000 digits
for m in (5, 7):
    assert [x % m for x in a[:26]] == rems(m, 26)

# the question
r, h = rems(7, N), hits(7, N)
assert len(h) == 405 and h == list(range(4, N + 1, 5)) and h[-1] == 2024
assert r[:5] == [1, 2, 3, 0, 1] and all(r[i] == r[i % 5] for i in range(N))
assert 5 * 405 == 2025 == N - 1 and r[N - 1] == 1
# area picture
assert 10 * 9 == 7 * 7 + 7 * 2 + 3 * 7 + 3 * 2 and 90 % 7 == 6
# solution 2: whatever sits before a zero, the next remainders are 1, 1, 2, 3, 0
for before in range(7):
    p, q, out = before, 0, []
    for _ in range(5):
        p, q = q, (p * q + 1) % 7
        out.append(q)
    assert out == [1, 1, 2, 3, 0]
assert N - 4 == 2022 and divmod(2022, 5) == (404, 2)
# wrong choices: A = one in seven, B = loop of six, C = jumps only, E = leftover counted
assert N // 7 == 289 and len(range(4, N + 1, 6)) == 338 and 405 - 1 == 404 and 405 + 1 == 406
bank = json.load(open("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json"))
q = next(q for q in (bank if isinstance(bank, list) else bank["questions"]) if q["id"] == "c1-254")
assert q["choices"] == [rf"\({c}\)" for c in (289, 338, 404, 405, 406)] and q["correct_index"] == 3

# variant: divisible by 5, first 100
v = rems(5, 100)
assert len(hits(5, 100)) == 14 and hits(5, 100)[0] == 6
assert v[:7] == [1, 2, 3, 2, 2, 0, 1] and all(v[i] == v[i % 7] for i in range(100))
assert 14 * 7 == 98 and v[98:] == [1, 2]

nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and max(map(len, lines)) <= 100, [l for l in lines if len(l) > 100]
print("ok", len(lines), "lines; question", len(h), "; variant", len(hits(5, 100)))
