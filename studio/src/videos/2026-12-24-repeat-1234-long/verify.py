"""amc_practice_amc8_mock_test_template:c2-226: 2026-digit number 1234 1234 ... mod 11."""

import json, pathlib, re
def bank(name, qid, ci):
    p = pathlib.Path(f"/home/brad/code/vnt/priv/quiz_banks/{name}.json")
    if not p.exists(): return
    def walk(o):
        if isinstance(o, dict):
            if o.get("id") == qid and "choices" in o: yield o
            for v in o.values(): yield from walk(v)
        elif isinstance(o, list):
            for v in o: yield from walk(v)
    q = next(walk(json.loads(p.read_text())))
    assert q["correct_index"] == ci
    return q
N = json.loads((pathlib.Path(__file__).parent / "narration.json").read_text())
SC = {s["id"]: s["lines"] for s in N["scenes"]}

CH = [0, 1, 2, 5, 10]; CI = 1
bank("amc_practice_amc8_mock_test_template", "c2-226", CI)
def rep(block, n): return (block * n)[:n]
s = rep("1234", 2026)
def mod(t, m):
    r = 0
    for c in t: r = (r * 10 + int(c)) % m
    return r
assert len(s) == 2026 and s.endswith("123412") and mod(s, 11) == CH[CI] == 1
assert divmod(2026, 4) == (506, 2)
# solution 1
assert 11 * 112 == 1232 and 1234 - 1232 == 2
assert 10000 == 9999 + 1 and 9999 == 11 * 909 and int("12341234") == 1234 * 10000 + 1234 and 12341234 % 11 == 4
assert 100 == 9 * 11 + 1
assert all(1234 * pow(10, 4 * k + 2, 11) % 11 == 2 and pow(10, 4 * k, 11) == 1 for k in range(506))
assert 506 * 2 == 1012 == 92 * 11 and mod(s[:2024], 11) == 0 and 12 - 11 == 1
# solution 2
assert all(pow(10, k, 11) == (1 if k % 2 == 0 else 10) for k in range(2026))
alt = sum((-1) ** i * int(c) for i, c in enumerate(reversed(s)))
assert s[-2:] == "12" and 2 - 1 == 1 and 4 - 3 + 2 - 1 == 2 and alt == 1013 == 1012 + 1 and 1013 - 92 * 11 == 1
# traps
assert mod(s[:2024], 11) == CH[0] and 1234 % 11 == CH[2]
ds = sum(map(int, s)); assert ds == 5063 and ds % 9 == 5 == CH[3] == mod(s, 9)
left = sum((-1) ** i * int(c) for i, c in enumerate(s)); assert left == -1013 and left + 92 * 11 == -1 and -1 + 11 == CH[4]
# variant
v = rep("1357", 50)
assert len(v) == 50 and divmod(50, 4) == (12, 2) and v.endswith("135713")
assert 3 - 1 == 2 and 7 - 5 + 3 - 1 == 4 == 1357 % 11 and 12 * 4 == 48 and 48 + 2 == 50 and 50 - 44 == 6 and 44 == 4 * 11
assert sum((-1) ** i * int(c) for i, c in enumerate(reversed(v))) == 50 and mod(v, 11) == 6
assert "one" in SC["sol1-count"][-1] and SC["variant-answer"][-1].startswith("Six")
print("answer 1 (B), variant 6, all checks pass")
