# Merge into .claude/skills/math-formula/challenges_verify.py (standalone: no imports needed).
def v_states_first_steps():
    def average(moves, start, goal, steps=4000):
        """average steps until the goal, by pushing the probabilities forward (no equations)"""
        now, avg = {start: 1.0}, 0.0
        for k in range(1, steps + 1):
            nxt = {}
            for s, q in now.items():
                for t in moves(s):
                    r = q / len(moves(s))
                    if t == goal:
                        avg += k * r
                    else:
                        nxt[t] = nxt.get(t, 0) + r
            now = nxt
        assert sum(now.values()) < 1e-12 and abs(avg - round(avg)) < 1e-6
        return round(avg)

    robot = average(lambda s: [s + 1, 0], 0, 3)
    grid = average(lambda d: [(a, b) for a in range(3) for b in range(3) if abs(a - d[0]) + abs(b - d[1]) == 1], (0, 0), (2, 2))
    return robot, grid
