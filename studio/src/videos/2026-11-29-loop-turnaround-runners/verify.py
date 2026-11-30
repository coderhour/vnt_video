"""Verify amc_practice_amc8_arithmetic_template:c2-159 (Ann turns around at every meeting).
Brute force: step-by-step simulation in exact fractions, meetings detected by crossing."""
from fractions import Fraction as F

def simulate(loop, ahead, va, vb, T, turns=True, dt=F(1, 4)):
    """Positions clockwise in metres. Returns meeting times t <= T (and the spots)."""
    a, b, da = F(0), F(ahead), 1          # da = +1 clockwise, -1 counterclockwise
    t, meets = F(0), []
    while t < T + 1000:                   # run past T so we also see the next meeting
        # gap g = clockwise distance from Ann to Ben, in [0, loop)
        g = (b - a) % loop
        closing = va * da - vb            # rate at which Ann gains clockwise on Ben
        # time until they coincide: if closing > 0, Ann closes the clockwise gap g;
        # if closing < 0 (head-on, Ann ccw), the counterclockwise gap loop - g closes
        if closing > 0:
            need = (g if g > 0 else loop) / closing
        else:
            ccw = (loop - g) if g > 0 else loop
            need = ccw / (-closing)
        if need <= dt:
            t += need
            a = (a + va * da * need) % loop
            b = (b + vb * need) % loop
            assert a == b
            meets.append((t, a))
            if turns:
                da = -da
            if len(meets) > 20:
                break
        else:
            t += dt
            a = (a + va * da * dt) % loop
            b = (b + vb * dt) % loop
    return meets

def count(meets, T, inclusive=True):
    return sum(1 for t, _ in meets if (t <= T if inclusive else t < T))

T = 9 * 60
assert T == 540
m = simulate(400, 200, 5, 3, T)
times = [t for t, _ in m]
assert times[:5] == [100, 150, 350, 400, 600], times[:5]
assert [p for _, p in m[:5]] == [100, 250, 50, 200, 0]   # meeting spots, m clockwise from Ann's start
ans = count(m, T)
choices = [3, 4, 5, 6, 7]
assert choices[1] == ans == 4                            # correct_index 1
# also brute force with a much finer step and second-by-second scan: same list
assert [t for t, _ in simulate(400, 200, 5, 3, T, dt=F(1, 16))][:5] == times[:5]

# Narration numbers
assert 200 / (5 - 3) == 100 and 5 - 3 == 2               # first chase
assert 5 + 3 == 8 and 400 / 8 == 50                      # head-on wait
assert 400 / 2 == 200                                    # chase wait: a full lap
assert 100 + 50 == 150 and 150 + 200 == 350 and 350 + 50 == 400 and 400 + 200 == 600
assert 600 > 540
assert 400 / 2 == 200                                    # Ben starts halfway round
# after each meeting the gap is a full loop: waits alternate 50, 200
waits = [times[i + 1] - times[i] for i in range(4)]
assert waits == [50, 200, 50, 200]
# Solution 2: cycle 250 s; chase meetings 100,350,600; head-on 150,400,650
assert 50 + 200 == 250
assert [100 + 250 * k for k in range(3)] == [100, 350, 600]
assert [150 + 250 * k for k in range(3)] == [150, 400, 650]
assert sum(1 for x in [100, 350, 600, 150, 400, 650] if x <= 540) == 2 + 2 == 4
# check line: at 100 s Ann ran 500 m, Ben 300 m, both 100 m past Ann's start
assert 5 * 100 == 500 and 3 * 100 == 300 and 500 % 400 == 100 and (200 + 300) % 400 == 100

# Traps
# C = 5: count the meeting at 600 s (bank note)
assert count(m, 600) == 5 and 600 == 10 * 60
# A = 3: if you ignore the turns, Ann laps Ben at 100, 300, 500
nt = simulate(400, 200, 5, 3, T, turns=False)
assert [t for t, _ in nt][:4] == [100, 300, 500, 700] and count(nt, T) == 3
# D = 6: if you thought every chase closes a 200 m gap like the first (100 s each)
fake, t, k = [], 100, 0
while t <= 540:
    fake.append(t); t += 50 if k % 2 == 0 else 200 // 2; k += 1
assert fake == [100, 150, 250, 300, 400, 450] and len(fake) == 6
assert t == 550
# E = 7: if you turned nine minutes into nine hundred seconds
assert [x for x in times if x < 900] == [100, 150, 350, 400, 600, 650, 850]
assert count(m, 900, inclusive=False) == 7 and 9 * 60 == 540

# Variant: 300 m loop, Ben 150 ahead, Ann 4 m/s, Ben 2 m/s, first 8 minutes
TV = 8 * 60
assert TV == 480
v = simulate(300, 150, 4, 2, TV)
vt = [t for t, _ in v]
assert vt[:6] == [75, 125, 275, 325, 475, 525], vt[:6]
assert 150 / 2 == 75 and 300 / 6 == 50 and 300 / 2 == 150 and 4 + 2 == 6 and 4 - 2 == 2
assert count(v, TV) == 5
assert 525 > 480

# Figure: no labelled length can act as a ruler for the answer (a count); Ben starts
# exactly opposite Ann (200 of 400 m) which is the true layout.
print("all checks pass: answer", ans, "variant", count(v, TV))
