"""Checks every number used in narration.json / brief.md (2026-12-25-flip-a-multiple-of-seven)."""
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent


def flip(n):
    return int(str(n)[::-1])


def both(p, zero_ok=False):
    return [n for n in range(100, 1000) if (zero_ok or n % 10) and n % p == 0 and flip(n) % p == 0]


win = both(7)
CHOICES = [12, 14, 16, 18, 24]
assert len(win) == 16 == CHOICES[2]

# examples
assert 168 == 7 * 24 and 861 == 7 * 123 and 112 == 7 * 16 and 211 % 7 == 1 and 861 - 168 == 99 * 7

# identities used by both solutions
for n in range(100, 1000):
    a, b, c = map(int, str(n))
    assert n - (100 * c + 10 * b + a) == 99 * (a - c)
    assert n % 7 == (2 * a + 3 * b + c) % 7
    assert 101 * a + 10 * b == (98 * a + 7 * b) + 3 * (a + b) == 91 * a + 10 * (a + b)
assert 99 == 98 + 1 and 98 == 7 * 14 and 91 == 7 * 13

# solution 1: mirrors, then twins
mirrors = [n for n in win if n == flip(n)]
assert [n for n in mirrors if n // 100 + n // 10 % 10 == 7] == [161, 252, 343, 434, 525, 616, 707]
assert [n for n in mirrors if n // 100 + n // 10 % 10 == 14] == [595, 686, 777, 868, 959]
assert len(mirrors) == 12
twins = [n for n in win if n not in mirrors]
assert twins == [168, 259, 861, 952]
pairs = {161: 168, 252: 259, 868: 861, 959: 952}
assert sorted(pairs.values()) == twins and all(m in mirrors and abs(t - m) == 7 for m, t in pairs.items())

# solution 2: rows by first digit, b choices x c choices
rows = {1: ([6], [1, 8]), 2: ([5], [2, 9]), 3: ([4], [3]), 4: ([3], [4]), 5: ([2, 9], [5]),
        6: ([1, 8], [6]), 7: ([0, 7], [7]), 8: ([6], [1, 8]), 9: ([5], [2, 9])}
assert sorted(100 * a + 10 * b + c for a, (bs, cs) in rows.items() for b in bs for c in cs) == win
assert [len(b) * len(c) for b, c in rows.values()] == [2, 2, 1, 1, 2, 2, 2, 2, 2]
assert 2 * 1 + 3 * 6 + 8 == 28

# traps
assert len(mirrors) == 12
assert len(mirrors) + sum(t > m for m, t in pairs.items()) == 14
assert sorted(set(both(7, True)) - set(win)) == [700, 770] and len(both(7, True)) == 18
assert 2 * len(mirrors) == 24

# variant
assert both(13) == [494, 585, 676, 767, 858, 949]

# script shape
scenes = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [t for s in scenes for t in s["lines"]]
assert len(lines) <= 60, len(lines)
print("all checks pass; lines:", len(lines), "; captions > 105 chars:", [(len(t), t) for t in lines if len(t) > 105])
