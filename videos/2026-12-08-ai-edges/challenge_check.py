def v_ai_edges():
    # filter: -1 left column, 0 middle, +1 right column; every patch row, left to right, reads 10, 50, 90
    f = [[-1, 0, 1]] * 3
    p = [[10, 50, 90]] * 3
    # returned as a string: choice A is "−240" (a real minus sign), which float() can't parse; must equal exactly one choice
    return str(sum(f[i][j] * p[i][j] for i in range(3) for j in range(3)))  # 3 x (90 - 10) = 240
