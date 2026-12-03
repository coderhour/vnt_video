#!/usr/bin/env python3
"""Content jobs started from the site (/site/jobs.html): `claude -p` with a project skill, run on main in this repo
with full tool access, one at a time. Jobs never publish and never commit: a person reviews the draft on the site.

jobs/<id>/job.json  {id, by, type, prompt, status: queued|running|done|failed|cancelled|interrupted, created,
                     started, ended, cost, session, resume_of, slugs: [new videos/<slug>/ folders]}
jobs/<id>/log.txt   readable transcript (text, tool calls), streamed while it runs
A follow-up ("request changes") is a new job that resumes the earlier job's Claude session.
"""
import json
import os
import signal
import subprocess
import threading
import time
from pathlib import Path

import youtube

ROOT = Path(__file__).resolve().parent.parent
JOBS = ROOT / "jobs"
TYPES = {  # type -> what the prompt starts with
    "math-explainer": "Use the math-explainer skill.",
    "math-formula": "Use the math-formula skill.",
    "math-short": "Use the math-short skill.",
    "science-explainer": "Use the science-explainer skill.",
    "science-short": "Use the science-short skill.",
    "screen-short": "Use the screen-short skill.",
    "free": "",
}
HEADLESS = """

(You run headless from the team's marketing site: nobody can answer questions, so make sensible choices and list them
at the end. Never publish anything and never git commit: the team reviews the draft on the site first. End with the
slug(s) of the video folders you made or changed.)"""
_lock = threading.Lock()
_wake = threading.Event()
_proc = {}  # job id -> running Popen (for cancel)


def claude_env():
    """Run claude on the machine's claude.ai subscription login, not an API key: an ANTHROPIC_API_KEY in the
    server's environment would take precedence and bill the API."""
    return {k: v for k, v in os.environ.items() if k not in ("ANTHROPIC_API_KEY", "ANTHROPIC_AUTH_TOKEN")}


def path(jid):
    if not isinstance(jid, str) or not jid.isalnum():
        raise ValueError("bad job id")
    return JOBS / jid


def read(jid):
    return json.loads((path(jid) / "job.json").read_text())


def write(job):
    f = path(job["id"]) / "job.json"
    f.parent.mkdir(parents=True, exist_ok=True)
    tmp = f.with_suffix(".tmp")
    tmp.write_text(json.dumps(job, indent=1, ensure_ascii=False))
    tmp.replace(f)


def update(jid, **kw):
    with _lock:
        job = read(jid)
        job.update(kw)
        write(job)
        return job


def all_jobs():
    return sorted((json.loads(f.read_text()) for f in JOBS.glob("*/job.json")), key=lambda j: j["id"], reverse=True)


def start(by, type_, prompt, resume_of=None):
    prompt = str(prompt or "").strip()
    if type_ not in TYPES or not prompt:
        raise ValueError("pick a type and write a prompt")
    session = None
    if resume_of:
        session = read(resume_of).get("session")
        if not session:
            raise ValueError("that job has no Claude session to continue")
    job = {"id": f"{time.time_ns():x}", "by": by, "type": type_, "prompt": prompt, "status": "queued",
           "created": youtube.now(), "resume_of": resume_of, "resume_session": session}
    with _lock:
        write(job)
    _wake.set()
    return job


def cancel(jid):
    job = read(jid)
    if job["status"] == "queued":
        return update(jid, status="cancelled", ended=youtube.now())
    if p := _proc.get(jid):
        os.killpg(p.pid, signal.SIGTERM)  # claude + its renders (own process group)
        return update(jid, status="cancelling")
    raise ValueError(f"job is {job['status']}")


def log(jid, tail=60_000):
    f = path(jid) / "log.txt"
    return f.read_text(errors="replace")[-tail:] if f.exists() else ""


def line(ev):
    """One stream-json event -> readable log text ('' to skip)."""
    if ev.get("type") == "assistant":
        out = []
        for c in ev.get("message", {}).get("content", []):
            if c.get("type") == "text":
                out.append(c["text"])
            elif c.get("type") == "tool_use":
                i = c.get("input", {})
                out.append(f"▸ {c['name']}: " + str(i.get("description") or i.get("command") or i.get("file_path")
                                                    or i.get("skill") or i.get("pattern") or "")[:300])
        return "\n".join(out)
    if ev.get("type") == "result":
        return f"\n■ {'failed' if ev.get('is_error') else 'done'} · ${ev.get('total_cost_usd', 0):.2f}\n{ev.get('result', '')}"
    return ""


def run(job):
    jid = job["id"]
    before = {m.parent.name: m.stat().st_mtime for m in (ROOT / "videos").glob("*/meta.json")}
    prompt = (TYPES[job["type"]] + "\n\n" if TYPES[job["type"]] else "") + job["prompt"] + HEADLESS
    cmd = ["claude", "-p", prompt, "--output-format", "stream-json", "--verbose", "--dangerously-skip-permissions"]
    if job.get("resume_session"):
        cmd += ["--resume", job["resume_session"]]
    update(jid, status="running", started=youtube.now())
    result = {}
    with (path(jid) / "log.txt").open("a") as logf:
        logf.write(f"$ {job['type']} · by {job['by']}\n{job['prompt']}\n\n")
        p = subprocess.Popen(cmd, cwd=ROOT, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, stdin=subprocess.DEVNULL,
                             text=True, start_new_session=True, env=claude_env())
        _proc[jid] = p
        for raw in p.stdout:
            try:
                ev = json.loads(raw)
            except ValueError:
                ev = {"type": "raw"}
                logf.write(raw)
            if ev.get("session_id") and ev.get("type") == "system" and ev.get("subtype") == "init":
                update(jid, session=ev["session_id"], auth=ev.get("apiKeySource"))  # "none" = subscription login
            if ev.get("type") == "result":
                result = ev
            if text := line(ev):
                logf.write(text + "\n")
            logf.flush()
        p.wait()
        _proc.pop(jid, None)
    # ponytail: "changed" = a meta.json added or touched while the job ran; another job or a person editing at the
    # same time would show up too (one job at a time keeps that rare)
    slugs = sorted(m.parent.name for m in (ROOT / "videos").glob("*/meta.json") if before.get(m.parent.name) != m.stat().st_mtime)
    status = "cancelled" if read(jid)["status"] == "cancelling" else \
        "failed" if p.returncode or result.get("is_error") else "done"
    update(jid, status=status, ended=youtube.now(), cost=result.get("total_cost_usd"), slugs=slugs,
           session=result.get("session_id") or read(jid).get("session"))


def worker():
    """One job at a time, oldest first. Started by serve.py."""
    for job in all_jobs():  # the server died mid-job: its claude was killed with it or is orphaned; don't rerun it
        if job["status"] in ("running", "cancelling"):
            update(job["id"], status="interrupted", ended=youtube.now())
    while True:
        queued = [j for j in all_jobs() if j["status"] == "queued"]
        if not queued:
            _wake.wait(30)
            _wake.clear()
            continue
        job = queued[-1]
        try:
            run(job)
        except Exception as e:  # claude missing, disk full: record it and go on with the queue
            update(job["id"], status="failed", ended=youtube.now(), error=str(e))


if __name__ == "__main__":  # self-check: queue + log formatting, no claude run
    import tempfile
    with tempfile.TemporaryDirectory() as d:
        JOBS = Path(d)
        a = start("t", "math-short", "make a short for x")
        b = start("t", "free", "y")
        assert [j["id"] for j in all_jobs()] == [b["id"], a["id"]] and a["status"] == "queued"
        assert cancel(b["id"])["status"] == "cancelled"
        for bad in (("nope", "x"), ("free", "  ")):
            try:
                start("t", *bad)
                raise AssertionError(bad)
            except ValueError:
                pass
        try:
            start("t", "free", "z", resume_of=a["id"])  # no session yet
            raise AssertionError("resume without session")
        except ValueError:
            pass
        try:
            path("../x")
            raise AssertionError("bad id accepted")
        except ValueError:
            pass
    assert line({"type": "assistant", "message": {"content": [{"type": "tool_use", "name": "Bash", "input": {"command": "ls"}}]}}) == "▸ Bash: ls"
    assert "ANTHROPIC_API_KEY" not in claude_env()
    assert "$1.50" in line({"type": "result", "total_cost_usd": 1.5, "result": "ok"})
    print("ok")
