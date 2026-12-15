"""verify.py for 2026-12-14-last-ant-off (amc_practice_amc8_arithmetic_template:c2-148).
Exact event simulation of REAL bouncing ants (Fractions), plus the hat/ghost shortcut,
traps as spoken, the variant, and the off-scale check."""
from fractions import Fraction as F

def simulate(L, ants, v):
    """ants: list of (pos, dir) dir=+1 right, -1 left. Returns (fall times per ant index, meetings log)."""
    pos = [F(p) for p, _ in ants]; d = [s for _, s in ants]
    alive = [True]*len(ants); t = F(0); fall = {}; log = []
    while any(alive):
        # next event: a fall or a meeting of adjacent facing ants
        idx = sorted([i for i in range(len(ants)) if alive[i]], key=lambda i: pos[i])
        cand = []
        for i in idx:
            dt = (L - pos[i]) / v if d[i] > 0 else pos[i] / v
            cand.append((dt, 'fall', i, None))
        for a, b in zip(idx, idx[1:]):
            if d[a] > 0 and d[b] < 0:
                cand.append(((pos[b]-pos[a]) / (2*v), 'meet', a, b))
        dt = min(c[0] for c in cand)
        for i in idx:
            pos[i] += d[i]*v*dt
        t += dt
        for c in cand:
            if c[0] == dt:
                if c[1] == 'fall':
                    alive[c[2]] = False; fall[c[2]] = t
                else:
                    d[c[2]] *= -1; d[c[3]] *= -1; log.append((t, pos[c[2]], c[2], c[3]))
    return fall, log

# ---- the question
L, v = 120, 2
ants = [(10, 1), (40, -1), (70, 1), (100, -1)]
fall, log = simulate(L, ants, v)
print('fall times', {ants[i][0]: float(t) for i, t in fall.items()})
print('meetings', [(float(t), float(p), ants[a][0], ants[b][0]) for t, p, a, b in log])
last = max(fall.values())
choices = [20, 50, 55, 60, 110]; correct_index = 2
assert last == choices[correct_index] == 55
# brute-force cross-check with a fine time grid (positions in half-cm, steps of 1/4 s)
def grid_sim(L, ants, v, sub=4):
    # unit = v/sub cm per step; all positions integers in these units
    u = F(v, sub); P = [int(F(p)/u) for p, _ in ants]; D = [s for _, s in ants]; Lu = int(L/u)
    alive = [True]*len(P); step = 0; ft = {}
    while any(alive):
        step += 1
        for i in range(len(P)):
            if alive[i]: P[i] += D[i]
        for i in range(len(P)):
            if alive[i] and (P[i] <= 0 or P[i] >= Lu): alive[i] = False; ft[i] = F(step, sub)
        for i in range(len(P)):
            for j in range(i+1, len(P)):
                if alive[i] and alive[j] and P[i] == P[j]: D[i] *= -1; D[j] *= -1
    return ft
assert grid_sim(L, ants, v) == fall

# ---- solution 1 numbers as spoken
assert log[0][0] == F(15, 2) and {log[0][1], log[1][1]} == {25, 85} and log[1][0] == F(15, 2)  # meet at 25 & 85 after 7.5 s
assert 2*v == 4 and F(30, 4) == F(15, 2)          # close gap 4 cm/s; 30 apart -> 7.5 s
assert F(25, 2) == F(25, 2) and F(15, 2) + F(25, 2) == 20 and fall[0] == 20   # ant from 10: 25 cm, 12.5 s, gone at 20 (FIRST off)
assert min(fall.values()) == fall[0]
assert 120 - 85 == 35 and F(15, 2) + F(35, 2) == 25 and fall[3] == 25          # ant from 100: 35 cm -> 25 s
assert 85 - 25 == 60 and F(60, 4) == 15 and log[2][0] == F(45, 2)             # 60 apart, 15 s later, at 22.5 s
mid = log[2][1]; assert mid == 55  # (position; NEVER spoken or labelled: it equals the answer)
assert (mid - 25) == 30 and 25 == 25 and F(30 + 25, 2) == F(55, 2) and F(45, 2) + F(55, 2) == 50 and fall[1] == 50  # ant from 40
assert (85 - mid) == 30 and 30 + 35 == 65 and F(65, 2) == F(65, 2) and F(45, 2) + F(65, 2) == 55 and fall[2] == 55  # ant from 70 last
# ---- solution 2: hats (pass-through)
hats = {p: ((L - p) if s > 0 else p) for p, s in ants}
assert hats == {10: 110, 40: 40, 70: 50, 100: 100}
assert sorted(F(x, v) for x in hats.values()) == sorted(fall.values()) == [20, 25, 50, 55]
assert F(110, 2) == 55
# ---- traps as spoken
assert min(fall.values()) == 20                    # A: stop at the first ant to fall
assert F(100, 2) == 50                             # B: follow the hat from 100: 100 / 2
assert F(120, 2) == 60                             # D: whole stick / 2 (bank note)
assert max(hats.values()) == 110                   # E: longest walk in cm (bank note)
# ---- variant
VL, vv = 100, 5
vants = [(20, 1), (35, -1), (60, 1), (85, -1)]
vf, vlog = simulate(VL, vants, vv)
assert grid_sim(VL, vants, vv) == vf
vh = {p: ((VL - p) if s > 0 else p) for p, s in vants}
assert vh == {20: 80, 35: 35, 60: 40, 85: 85} and len(vlog) >= 2
assert max(vf.values()) == F(85, 5) == 17
assert 17 not in choices
print('variant fall times', {vants[i][0]: float(t) for i, t in vf.items()}, 'meetings', len(vlog))
# ---- off-scale check: figure before the pause shows only positions 0,10,40,70,100,120 (cm), the answer is a TIME (55 s).
# No labelled length equals 55; the meeting point 55 cm must not be labelled anywhere (sol1 shows a star only).
labels = [0, 10, 40, 70, 100, 120, 30, 2]
assert 55 not in labels
print('ALL CHECKS PASS: answer C = 55 s; variant 17 s')
