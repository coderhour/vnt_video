"""Writes speech.ts: per-line voiced start/end and interior silence gaps (frames, relative to line start), for word timing."""
import json, re, subprocess, sys, pathlib
slug = pathlib.Path(__file__).resolve().parent.name
pub = pathlib.Path(__file__).resolve().parents[3] / "public"
tl = json.load(open(pub / slug / "timeline.json"))
out = {}
for s in tl["scenes"]:
    for i, l in enumerate(s["lines"]):
        r = subprocess.run(["ffmpeg", "-i", str(pub / l["file"]), "-af", "silencedetect=n=-38dB:d=0.12", "-f", "null", "-"], capture_output=True, text=True)
        starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", r.stderr)]
        ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", r.stderr)]
        dur = float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr).group(1)) * 3600 + float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr).group(2)) * 60 + float(re.search(r"Duration: (\d+):(\d+):([\d.]+)", r.stderr).group(3))
        st, en = 0.0, dur
        gaps = []
        for k, a in enumerate(starts):
            b = ends[k] if k < len(ends) else dur
            if a <= 0.05: st = b
            elif b >= dur - 0.05: en = a
            else: gaps.append([round(a * 30), round(b * 30)])
        out[f"{s['id']}:{i}"] = {"s": round(st * 30), "e": round(en * 30), "g": gaps}
open(pathlib.Path(__file__).parent / "speech.ts", "w").write("export const SPEECH: Record<string, { s: number; e: number; g: number[][] }> = " + json.dumps(out) + ";\n")
print(len(out), "lines")
