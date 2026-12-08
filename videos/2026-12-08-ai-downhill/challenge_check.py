def v_ai_downhill():
    err = lambda w: (w - 5) ** 2  # the gap between w and 5, squared
    w, step = 0, 3
    while True:  # peek one step each way; move to the lower side only if it is smaller than here, else stop
        best = min((w - step, w + step), key=err)
        if err(best) >= err(w):
            return w  # 6 (0 -> 3 -> 6; at 6: 3 has 4, 9 has 16, both > 1)
        w = best
