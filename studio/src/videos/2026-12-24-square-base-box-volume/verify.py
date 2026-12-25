"""Verify c1-920: square-bottom box, whole edges, volume = surface area. Largest volume?"""
CHOICES = [216, 250, 256, 432, 576]
CORRECT_INDEX = 3
vol = lambda b, h: b * b * h
area = lambda b, h: 2 * b * b + 4 * b * h

boxes = [(b, h) for b in range(1, 1500) for h in range(1, 1500) if vol(b, h) == area(b, h)]
assert boxes == [(5, 10), (6, 6), (8, 4), (12, 3)], boxes
vols = [vol(*x) for x in boxes]
assert vols == [250, 216, 256, 432] and max(vols) == CHOICES[CORRECT_INDEX] == 432

# algebra: divide by b -> bh = 2b + 4h -> (b-4)(h-2) = 8; bounds; monotone stop rule
for b in range(1, 200):
    for h in range(1, 200):
        e = vol(b, h) == area(b, h)
        assert e == (b * h == 2 * b + 4 * h) == ((b - 4) * (h - 2) == 8)
        if e:
            assert b >= 5 and h >= 3
        if b > 12 and h >= 3:
            assert b * h > 2 * b + 4 * h
assert all((3 * b > 2 * b + 12) == (b > 12) for b in range(1, 500))    # past 12, h = 3 already makes bh too big
H = [2 * b / (b - 4) for b in range(5, 500)]
assert all(u > v for u, v in zip(H, H[1:]))                          # bigger b needs a smaller h
# the list, as spoken: (b-4)h = 2b
said = {5: (10, 1), 6: (12, 2), 7: (14, 3), 8: (16, 4), 9: (18, 5), 10: (20, 6), 11: (22, 7), 12: (24, 8)}
for b, (r, k) in said.items():
    assert r == 2 * b and k == b - 4 and (r % k == 0) == (b in (5, 6, 8, 12))
# check of the answer box
assert 2 * 12 * 12 == 288 and 12 * 3 == 36 and 4 * 36 == 144 and 288 + 144 == 432
# picture
pairs = [(d, 8 // d) for d in range(1, 9) if 8 % d == 0]
assert 4 * 2 == 8 and pairs == [(1, 8), (2, 4), (4, 2), (8, 1)] and [(p + 4, q + 2) for p, q in pairs] == boxes
# traps
assert vol(6, 6) == 216 == CHOICES[0] and vol(5, 10) == 250 == CHOICES[1] and vol(8, 4) == 256 == CHOICES[2]
assert vol(12, 4) == 576 == CHOICES[4] and vol(12, 4) != area(12, 4) == 480
# figure before the pause: b drawn 1 : h drawn 0.75, no numbers on it, not the shape of any box that fits
assert all(abs(h / b - 0.75) > 0.2 for b, h in boxes)

# variant: no lid, volume = bottom + four sides
v = [(b, h) for b in range(1, 1500) for h in range(1, 1500) if b * b * h == b * b + 4 * b * h]
assert v == [(5, 5), (6, 3), (8, 2)] and [vol(*x) for x in v] == [125, 108, 128]
assert all((b * h == b + 4 * h) == ((b - 4) * (h - 1) == 4) for b in range(1, 99) for h in range(1, 99))
assert [(d + 4, 4 // d + 1) for d in (1, 2, 4)] == v
print("answer 432, variant 128, all checks pass")
