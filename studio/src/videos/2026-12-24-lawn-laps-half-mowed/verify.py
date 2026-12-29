"""geometry c1-264: laps to mow at least half of 30x20; answer 4 (index 2), variant 40x30 -> 5"""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
L = {s["id"]: [l.lower() for l in s["lines"]] for s in D["scenes"]}
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 0: return "negative " + w(-n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    if n % 1000 >= 100 and n > 1000: return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
def said(scene, line, *vals):
    """The derived values are spoken, in this order, in that line (1-based)."""
    t, at = L[scene][line - 1], 0
    for v in vals:
        v = w(v) if isinstance(v, int) else v
        k = t.find(v, at); assert k >= 0, (scene, line, v, t); at = k + len(v)


CH = [2, 3, 4, 5, 6]
def sim(a, b):
    """Mow a grid of 1 m cells lap by lap; returns cells mowed per lap."""
    left = {(x, y) for x in range(a) for y in range(b)}; out = []
    while left:
        x0, x1 = min(x for x, _ in left), max(x for x, _ in left); y0, y1 = min(y for _, y in left), max(y for _, y in left)
        lap = {(x, y) for x, y in left if x in (x0, x1) or y in (y0, y1)}
        left -= lap; out.append(len(lap))
    return out
def fewest(a, b):
    m, n = 0, 0
    for n, k in enumerate(sim(a, b), 1):
        m += k
        if 2 * m >= a * b: return n
laps = sim(30, 20); ans = fewest(30, 20)
assert ans == 4 == CH[2]
left = [600 - sum(laps[:n]) for n in range(len(laps) + 1)]
assert all(left[n] == (30 - 2 * n) * (20 - 2 * n) for n in range(len(left)))
assert laps[:4] == [96, 88, 80, 72] and all(p - q == 8 for p, q in zip(laps, laps[1:-1]))
said("question", 5, *CH); said("sol1-left", 2, 30, 20, 600, 300)
said("sol1-laps", 1, 28, 18, left[1]); said("sol1-laps", 2, 26, 16, left[2]); said("sol1-laps", 3, 24, 14, left[3])
said("sol1-laps", 4, 22, 12, left[4]); said("sol1-laps", 6, ans)
assert left[3] > 300 >= left[4]
assert 2 * 30 + 2 * 18 == 96; said("sol2", 2, 30, 18); said("sol2", 3, 60, 36, laps[0])
said("sol2", 4, 8, laps[1]); said("sol2", 5, laps[2], laps[3]); said("sol2", 6, 96, 88, 80, sum(laps[:3])); said("sol2", 7, 72, sum(laps[:4]))
# traps
said("traps", 1, 2, left[2], 600); assert 600 - left[2] < 300
per = 2 * (30 + 20); assert per == 100 and per - laps[0] == 4 and next(n for n in range(1, 9) if n * per >= 300) == 3 == CH[1]   # 4 corners counted twice
said("traps", 2, 3, 100, 100); said("traps", 3, 3, sum(laps[:3]))
assert len(laps) == 10 and len(laps) // 2 == 5 == CH[3]; said("traps", 4, 5, 10, 10)
assert 6 - ans == 2; said("traps", 6, 6, 2)
# variant
assert fewest(40, 30) == 5 and 32 * 22 == 704 and 30 * 20 == 600 == 40 * 30 // 2 and sum(sim(40, 30)[:5]) == 600
said("variant-answer", 1, 40, 30, 1200 // 100, "hundred", 600); assert (40 - 2 * 4, 30 - 2 * 4) == (32, 22); said("variant-answer", 2, 2, 2, 4, 32, 22); said("variant-answer", 3, 704); said("variant-answer", 4, 30, 20, 600); said("variant-answer", 6, 5)
# off-scale lawn before the pause: 1000 x 560 px, strip 45 px: counting strips by eye gives 3, not 4
n = next(n for n in range(1, 9) if (1000 - 90 * n) * (560 - 90 * n) <= 280000); assert n == 3 != ans
print("OK 4 / 5")
# pre-pause figure (Composition.tsx): lawn 1000 x 560 px with a 45 px strip, off-scale. Counting 45 px strips by eye must not give the answer.
def drawn(w, h, s):
    k = 0
    while (w - 2 * s * k) * (h - 2 * s * k) > w * h / 2: k += 1
    return k
assert drawn(1000, 560, 45) == 3 != ans and drawn(1000, 560, 45) != CH[2]
assert drawn(900, 520, 45) == 3 != fewest(40, 30) == 5   # variant figure (900 x 520, 45 px strip)
