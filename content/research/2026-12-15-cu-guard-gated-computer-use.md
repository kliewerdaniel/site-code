---
author: Daniel Kliewer
canonical_url: /blog/2026-12-15-cu-guard-gated-computer-use
date: 2026-12-15
description: "A gated, verified computer-use MCP server for Hermes: dry-run plans, a server-enforced gate, mandatory verification, change-gated watch, fast commands."
image: /images/2026-12-15-cu-guard-hero.jpg
layout: post
title: "Gating the Agent: Verified Computer Use for Hermes"
og:description: "A gated, verified computer-use MCP server for Hermes: dry-run plans, a server-enforced gate, mandatory verification, change-gated watch, fast commands."
og:image: /images/2026-12-15-cu-guard-hero.jpg
og:title: "Gating the Agent: Verified Computer Use for Hermes"
og:type: article
og:url: /blog/2026-12-15-cu-guard-gated-computer-use
tags:
  - ai-agents
  - agent-architecture
  - guardrails
  - verification
  - reproducibility
  - local-first
twitter:card: summary_large_image
twitter:description: "A gated, verified computer-use MCP server for Hermes: dry-run plans, a server-enforced gate, mandatory verification, change-gated watch, fast commands."
twitter:image: /images/2026-12-15-cu-guard-hero.jpg
twitter:title: "Gating the Agent: Verified Computer Use for Hermes"
---

I wanted Hermes to drive a Mac as well as [freefall](https://github.com/walidboulanouar/freefall) does — freefall is a voice + screen agent for macOS whose whole design is a split: a Swift client that captures the screen, reads the accessibility tree, and posts input, and a brain that plans and applies a safety gate. Hermes already had the client primitives (through `cua-driver`): AX trees with stable tokens, text insertion, key combos, scrolling, full-resolution captures. What it did not have was the loop and the gate as *tool-level behavior* — a dry-run that provably posts nothing, a policy the agent cannot route around, a verify step that is not optional, and change-gated observation instead of blind polling.

So I built the missing layer as a small MCP server, `cu-guard`, and wrote this post so anyone — agent or human — can replicate it. The code is at [github.com/kliewerdaniel/cu-guard](https://github.com/kliewerdaniel/cu-guard) (MIT).

## The architecture, in one picture

```
Agent (Hermes, the planner)
   |  tools/call (JSON-RPC over stdio)
   v
cu-guard (the gate + executor + verifier)   <- this repo
   |  MCP client, spawns as a child process
   v
cua-driver (the client: AX tree, CGEvent, ScreenCaptureKit-equivalent capture)
   |
   v
macOS / the target app
```

freefall has the same shape: the client observes and executes, the brain plans and gates. Here Hermes is the brain, and `cu-guard` is the gated client. The server does not reimplement AX or event posting — it spawns `cua-driver` as a child and relays calls, inheriting its TCC grants and tested code. Policy lives in the wrapper, where it can be enforced and tested.

## Annotated repository tree

```
cu-guard/
├── server.py            889 lines  the MCP server: 7 tools, the gate, verification, watch
├── test_guarded.py      409 lines  end-to-end suite against a real TextEdit document (19 checks)
├── README.md             62 lines  setup, tools, gate policy, test instructions, limits
├── LICENSE                    MIT  Copyright (c) 2026 Daniel Kliewer
├── .gitignore               ignores __pycache__ / *.pyc / .DS_Store
└── skills/
    └── computer-use-freefall-parity/
        └── SKILL.md      the agent-facing procedure (observe → plan → gate → act → verify)
```

- `server.py` — the whole product. Newline-delimited JSON-RPC 2.0 over stdio. It spawns `cua-driver` as a child MCP client and relays `observe`/`act` calls, keeps a per-`(pid, window_id)` snapshot, classifies every action against the gate, executes (background delivery by default), and verifies from a fresh snapshot. `watch` polls with change detection and a stale-frame guard.
- `test_guarded.py` — the parity anchor. It drives a real TextEdit document through the server over MCP, asserts the gate, dry-run, verification, stale refusal, the confirm path, fast commands, change-gated watch, and a real quit — then verifies the window *and* the process are gone.
- `skills/computer-use-freefall-parity/SKILL.md` — the procedure an agent should follow when driving computer use through this server, including the gate rules and the delivery ladder.

## Data contracts

The server speaks MCP (JSON-RPC 2.0, newline-delimited, stdio). The contracts that matter when replicating:

**Snapshot / target identity.** Every element carries an `element_index` and a stable `element_token` scoped to a `snapshot_id`. A target is `{pid, window_id, element_index|element_token, snapshot_id?}`. Stale `snapshot_id` or token is re-resolved against a fresh observation by element index, or refused with a clear error — never retried blind. Pixel targets pass `x, y` instead of an element.

**Action envelope.** `act` takes `action` (`click`, `type_text`, `press_key`, `set_value`, `scroll`), `pid`, `window_id`, the target (element/token or `x,y`), optional `key`/`modifiers`/`button`/`count`/`value`, `delivery_mode` (`background` default, `foreground` escalation), and `confirm` (only for the confirm class).

**Result envelope.** `ok` is true only when verification passed. `verification` is `{status: verified|unverifiable|error, evidence, snapshot_id}`. `driver_result` carries the driver's own `{effect, route, evidence}`. `posted` says whether anything was sent. `unverifiable` is a truthful result, never a success.

**Gate verdicts.** `ok` (proceed), `confirm` (requires the caller to have user consent and retry with `confirm=true`), `refuse` (password/secure fields — never typed or read). `plan` returns the same verdict plus `requires_confirmation` and `expected_effect`, without posting.

**Watch result.** `{changed: bool, bbox: [x,y,w,h] | null, scope: "window"|"desktop", screenshot_b64, ...}` — returned only on a real change (>300 differing pixels), else it polls until `max_seconds`.

**Exit/code conventions for the suite.** `0` all checks passed, `1` any check failed, `2` refused to run (foreign TextEdit documents or an unusable setup).

## Exact ordering (where these pipelines break)

1. Install Python 3.13 + Pillow; keep `cua-driver` 0.28.1 at `/Applications/CuaDriver.app/Contents/MacOS/cua-driver` (do not rely on `PATH` — see trap 2).
2. Place `server.py`; it is stdlib + Pillow only.
3. Register it with Hermes: `hermes mcp add cu --command /opt/homebrew/bin/python3.13 --args /path/to/server.py`, set `mcp_servers.cu.enabled true`, then `hermes mcp test cu` (expect connected, 7 tools). Restart Hermes to load the tools into a session.
4. Run the suite with TextEdit otherwise idle: `python3 test_guarded.py`. The suite normalizes TextEdit's restored leftovers (closing empty/marked windows, refusing any foreign document) and exits `2` rather than touch user work.
5. Only then drive it: `observe` → `plan` (dry-run) → `act` (with `confirm=true` if the plan says so) → trust the `verification` block → `watch`/`verify` between steps.

Order matters: register before you test the MCP wiring; test before you rely on it; normalize before you assume a single document.

## Traps exposed while building this

Each trap is attached to the step it affects and carries the measurement that exposed it.

1. **`watch` diffed a stale screenshot.** The driver would not write a fresh screenshot for a window on a non-current Space, and the watcher happily diffed the previous frame — so a real edit was missed. Fixed by capturing the window only when it is on the current Space, else falling back to the desktop, and refusing to diff a screenshot file that was not freshly written (`mtime`/size check). Measurement: the watch test missed a landed edit before the fix; passes after.

2. **Driver resolution by `PATH`.** A stale `cua-driver` 0.21.0 sat in Hermes' tools `PATH` and a daemon contract mismatch (`0.8.0` vs `0.7.0`) produced "Connection closed" under Hermes while the same binary worked from a shell. Fixed by pinning the absolute 0.28.1 bundle path, with an override (`CU_GUARD_DRIVER`). Measurement: the server crashed at spawn under Hermes; works with the absolute path.

3. **A verified quit that wasn't.** The verifier treated *any* tree change as a verified action — so `cmd+q` that opened a Save dialog reported "verified" while TextEdit stayed open. Fixed at the root: for `cmd+q`, the server now verifies only by the window actually disappearing (polling up to ~3s), and returns `unverifiable` if the app is still running. The test additionally asserts the process is gone, not just the window. Measurement: before, the quit check passed with the app alive; after, it fails loudly instead.

4. **A tautological fast check.** One assertion was `check(..., True, "")` — it passed without testing anything. Replaced with the real contract: the fast key was posted, and its verification is honestly `unverifiable` because select-all changes the selection, not the AX tree. Measurement: the old line passed vacuously; the new one asserts `posted` and verified-or-unverifiable.

5. **TextEdit restores its window set on launch.** Repeated runs left a pile of windows (including a junk `ZXHello.rtf`) that the suite then had to distinguish from the document it drives. The suite normalizes its own leftovers (empty or marker-containing windows, closed without saving) and refuses any foreign document, exiting `2` with a clear message. Measurement: without normalization, the suite picked a restored window and the quit check saw extra windows; with it, the run drives one known document and cleans up after itself.

## The full test harness (the parity anchor)

This is the exact `test_guarded.py` from the repo — the artifact the verification claims rest on:

```python
#!/usr/bin/env python3
"""End-to-end tests for cu-guard: exercises the gate, dry-run, verification,
stale snapshots, the confirm path, fast commands, and change-gated watch
against a real TextEdit window."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import time

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from server import DriverClient, Guard, Target  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
SERVER = [sys.executable, os.path.join(HERE, "server.py")]

results: list[tuple[str, bool, str]] = []


def check(name: str, cond: bool, detail: str = "") -> None:
    results.append((name, cond, detail))
    print(("PASS" if cond else "FAIL"), "-", name, ("" if cond else f"  [{detail}]"))


class Client:
    def __init__(self) -> None:
        self.p = subprocess.Popen(SERVER, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, bufsize=1)
        self._id = 0
        self._send({"jsonrpc": "2.0", "id": 0, "method": "initialize",
                    "params": {"protocolVersion": "2024-11-05", "capabilities": {}, "clientInfo": {"name": "test", "version": "1"}}})
        self._read_id(0)
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized", "params": {}})

    def _send(self, msg: dict) -> None:
        assert self.p.stdin is not None
        self.p.stdin.write(json.dumps(msg) + "\n")
        self.p.stdin.flush()

    def _read_id(self, want: int) -> dict:
        assert self.p.stdout is not None
        while True:
            line = self.p.stdout.readline()
            if not line:
                raise RuntimeError("server closed stdout: " + (self.p.stderr.read() if self.p.stderr else ""))
            msg = json.loads(line)
            if msg.get("id") == want:
                if "error" in msg:
                    raise RuntimeError(f"rpc error: {msg['error']}")
                return msg.get("result", {})

    def call(self, tool: str, args: dict) -> dict:
        self._id += 1
        self._send({"jsonrpc": "2.0", "id": self._id, "method": "tools/call",
                    "params": {"name": tool, "arguments": args}})
        res = self._read_id(self._id)
        content = res.get("content") or []
        text = "".join(c.get("text", "") for c in content if c.get("type") == "text")
        return json.loads(text)


def _doc_window(raw: DriverClient, w: dict) -> dict | None:
    obs = raw.call("get_window_state", {"pid": w["pid"], "window_id": w["window_id"], "include_screenshot": False})
    els = (obs.get("structuredContent") or {}).get("elements") or []
    if any(e.get("role") == "AXTextArea" for e in els):
        return w
    return None


def setup_editor() -> tuple[int, int]:
    """Open TextEdit and return (pid, document window_id) for exactly one document.

    The suite starts only when TextEdit is not running with windows (precondition
    in main), so a fresh launch yields exactly one document; anything else is a
    setup error rather than a guess.
    """
    subprocess.run(["open", "-a", "TextEdit"], check=False)
    time.sleep(2.5)
    # create a fresh document so the suite never drives a restored window
    subprocess.run(["osascript", "-e", 'tell application "TextEdit" to make new document'], check=False)
    time.sleep(2.5)
    raw = DriverClient(["cua-driver"])
    try:
        docs = [w for w in _textedit_windows(raw) if _doc_window(raw, w) is not None]
        if not docs:
            raise RuntimeError("no TextEdit document window found after launch")
        # Prefer an on-screen document and bring it forward; off-Space windows
        # return an empty AX tree, so an element-indexed snapshot from one is
        # unusable. Retry the observe until a text area actually appears.
        def _has_textarea(w: dict) -> bool:
            o = raw.call("get_window_state", {"pid": w["pid"], "window_id": w["window_id"], "include_screenshot": False})
            return any(e.get("role") == "AXTextArea" for e in (o.get("structuredContent") or {}).get("elements") or [])

        def _bring_on_screen(w: dict) -> None:
            if w.get("is_on_screen", True):
                return
            b = w.get("bounds") or {}
            try:
                raw.call("set_window_frame", {"pid": w["pid"], "window_id": w["window_id"],
                                             "x": 100, "y": 100,
                                             "width": b.get("width") or 800, "height": b.get("height") or 600})
            except Exception:  # noqa: BLE001
                pass

        order = sorted(docs, key=lambda w: (not w.get("is_on_screen", True), -(w.get("window_id") or 0)))
        doc = None
        for cand in order:
            _bring_on_screen(cand)
            for _ in range(12):
                try:
                    raw.call("click", {"pid": cand["pid"], "window_id": cand["window_id"],
                                       "x": (cand.get("bounds") or {}).get("width", 800) / 2,
                                       "y": (cand.get("bounds") or {}).get("height", 600) / 2,
                                       "delivery_mode": "foreground"})
                except Exception:  # noqa: BLE001
                    pass
                time.sleep(0.5)
                if _has_textarea(cand):
                    doc = cand
                    break
            if doc is not None:
                break
        if doc is None:
            raise RuntimeError("no TextEdit document with an AXTextArea came to the front")
        time.sleep(0.5)
        return doc["pid"], doc["window_id"]
    finally:
        raw.close()


def find_text_area(obs: dict) -> dict:
    for e in obs["elements"]:
        if e.get("role") == "AXTextArea":
            return e
    raise RuntimeError("no AXTextArea in snapshot")


def _textedit_windows(raw: DriverClient) -> list[dict]:
    wins = raw.call("list_windows", {})["structuredContent"]["windows"]
    return [w for w in wins if w.get("app_name") == "TextEdit"]


def _windows_for(raw: DriverClient, pid: int) -> list[dict]:
    wins = raw.call("list_windows", {})
    windows = wins.get("windows") or wins.get("structuredContent", {}).get("windows") or []
    return [w for w in windows if w.get("pid") == pid]


def _close_window(raw: DriverClient, w: dict) -> bool:
    """Close one window without saving, bringing it on-screen first if needed."""
    if not w.get("is_on_screen", True):
        b = w.get("bounds") or {}
        try:
            raw.call("set_window_frame", {"pid": w["pid"], "window_id": w["window_id"],
                                         "x": 100, "y": 100,
                                         "width": b.get("width") or 800, "height": b.get("height") or 600})
            time.sleep(0.4)
        except Exception:  # noqa: BLE001
            pass
    try:
        raw.call("click", {"pid": w["pid"], "window_id": w["window_id"],
                           "x": (w.get("bounds") or {}).get("width", 800) / 2,
                           "y": (w.get("bounds") or {}).get("height", 600) / 2,
                           "delivery_mode": "foreground"})
    except Exception:  # noqa: BLE001
        pass
    time.sleep(0.3)
    try:
        raw.call("press_key", {"pid": w["pid"], "key": "w", "modifiers": ["cmd"], "delivery_mode": "foreground"})
    except Exception:  # noqa: BLE001
        pass
    time.sleep(0.7)
    # answer a save prompt if one appeared
    for ww in raw.call("list_windows", {})["structuredContent"]["windows"]:
        if not ww.get("is_on_screen", True):
            continue
        obs = raw.call("get_window_state", {"pid": ww["pid"], "window_id": ww["window_id"], "include_screenshot": False})
        els = (obs.get("structuredContent") or {}).get("elements") or []
        btn = next((e for e in els if e.get("role") == "AXButton" and "don't save" in str(e.get("label") or "").lower()), None)
        if btn is not None:
            raw.call("click", {"element_token": btn["element_token"], "pid": ww["pid"], "window_id": ww["window_id"], "delivery_mode": "foreground"})
            time.sleep(1.0)
            break
    return not any(x["window_id"] == w["window_id"] for x in _textedit_windows(raw))


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
        return True
    except ProcessLookupError:
        return False
    except PermissionError:
        return True


def main() -> int:
    # 0. syntax/unit: password classifier refuses
    g = Guard.__new__(Guard)  # no driver spawn; pure classify test
    fake = Target([], "s00000000:0", index=0)
    fake.el = {"element_index": 0, "role": "AXTextField", "label": "Password", "value": ""}
    verdict, reasons = Guard.classify("type_text", fake)
    check("unit: password field refused", verdict == "refuse" and reasons, f"verdict={verdict}")

    # 1. handshake + tool discovery
    c = Client()
    tools = c.call("observe", {}) if False else None  # placeholder to keep typing quiet
    # tools/list via raw rpc
    c._id += 1
    c._send({"jsonrpc": "2.0", "id": c._id, "method": "tools/list", "params": {}})
    listing = c._read_id(c._id)
    names = sorted(t["name"] for t in listing.get("tools", []))
    check("unit: server exposes 7 tools", len(names) == 7, str(names))

    # 2. setup a real document
    pid, window_id = setup_editor()
    print(f"    editor: pid={pid} window={window_id}")

    # 2b. normalize leftovers: TextEdit restores its window set on launch, so
    #     empty windows and windows holding this suite's own markers are closed
    #     without saving; any foreign document is refused so the suite never
    #     touches user work. The suite keeps driving its one document.
    raw = DriverClient(["cua-driver"])
    try:
        markers = ("Hello from cu-guard", "dry run check", "should not appear", "ZXHello")

        def _val(w):
            obs = raw.call("get_window_state", {"pid": w["pid"], "window_id": w["window_id"], "include_screenshot": False})
            els = (obs.get("structuredContent") or {}).get("elements") or []
            ta = next((e for e in els if e.get("role") == "AXTextArea"), None)
            return str((ta or {}).get("value") or "")

        def _is_leftover(w):
            v = _val(w)
            if not v.strip():
                return True
            if any(m in v for m in markers):
                return True
            # this suite's own chaos artifact from earlier runs ("ZXHello.rtf")
            return "zxhello" in str(w.get("title") or "").lower()

        extras = [w for w in _textedit_windows(raw) if w["window_id"] != window_id]
        foreign = [(w.get("window_id"), w.get("title"), len(_val(w))) for w in extras if not _is_leftover(w)]
        if foreign:
            print("ERROR: foreign TextEdit documents:", foreign)
            print("Close or save them, then re-run (the suite quits TextEdit at the end).")
            c.p.terminate()
            return 2
        for w in extras:
            if not _is_leftover(w):
                continue
            _close_window(raw, w)
            time.sleep(0.4)
    finally:
        raw.close()

    obs = c.call("observe", {"pid": pid, "window_id": window_id})
    check("observe returns snapshot + elements", obs.get("ok") and obs.get("element_count", 0) > 0, str(list(obs.keys()))[:80])
    ta = find_text_area(obs)
    print(f"    text area: index={ta['element_index']} token={ta.get('element_token')}")

    # 3. dry-run plan: must not post
    plan = c.call("plan", {"action": "type_text", "pid": pid, "window_id": window_id,
                          "element_token": ta["element_token"], "text": "dry run check"})
    check("plan is dry-run and posts nothing", plan.get("ok") and plan.get("dry_run") and plan.get("posted") is False, json.dumps(plan)[:200])
    check("plan risk ok for benign text", plan.get("risk", {}).get("verdict") == "ok", json.dumps(plan.get("risk")))

    # 4. live act + verification
    act = c.call("act", {"action": "type_text", "pid": pid, "window_id": window_id,
                        "element_token": ta["element_token"], "text": "Hello from cu-guard."})
    check("act types and verifies", act.get("ok") is True and act.get("verification", {}).get("status") == "verified",
          json.dumps(act.get("verification")) + " " + json.dumps(act.get("driver_result")))

    # 5. independent read-back via verify tool
    ver = c.call("verify", {"pid": pid, "window_id": window_id, "check": "contains",
                          "element_index": ta["element_index"], "value": "Hello from cu-guard."})
    check("verify tool reads back typed text", ver.get("ok") is True, json.dumps(ver))

    # 6. stale snapshot_id is refused
    stale = c.call("act", {"action": "type_text", "pid": pid, "window_id": window_id,
                          "element_index": ta["element_index"], "snapshot_id": "s00000000",
                          "text": "should not appear"})
    check("stale snapshot_id refused", stale.get("ok") is False and "snapshot" in stale.get("error", "").lower(), stale.get("error", ""))

    # 7. confirm gate: destructive key combo without confirm is refused
    plan_q = c.call("plan", {"action": "press_key", "pid": pid, "window_id": window_id,
                           "key": "q", "modifiers": ["cmd"]})
    check("plan flags cmd+q as confirmation-required",
          plan_q.get("requires_confirmation") is True and plan_q.get("risk", {}).get("verdict") == "confirm",
          json.dumps(plan_q.get("risk")))
    blocked = c.call("act", {"action": "press_key", "pid": pid, "window_id": window_id,
                           "key": "q", "modifiers": ["cmd"]})
    check("act refuses cmd+q without confirm", blocked.get("ok") is False and "onfirmation" in blocked.get("error", "").lower(),
          blocked.get("error", ""))
    # and the app must still be alive (not quit)
    alive = c.call("observe", {"pid": pid, "window_id": window_id})
    check("TextEdit still alive after refused cmd+q", alive.get("ok") is True, "")

    # 8. fast commands
    fast = c.call("fast", {"command": "scroll_down", "pid": pid, "window_id": window_id, "amount": 2})
    check("fast scroll_down works", fast.get("ok") is True, json.dumps(fast)[:200])
    fast_key = c.call("fast", {"command": "key", "pid": pid, "window_id": window_id, "key": "a", "modifiers": ["cmd"]})
    # select-all changes the selection, not the AX tree, so verification is
    # honestly unverifiable; the contract is "posted, and verified or unverifiable"
    check("fast key cmd+a posted (select-all; no AX read-back)",
          fast_key.get("posted") is True
          and (fast_key.get("ok") is True or fast_key.get("verification", {}).get("status") == "unverifiable"),
          json.dumps(fast_key)[:160])

    # 9. watch: change-gated, with a world change made outside the gate
    got = {}
    def run_watch():
        got.update(c.call("watch", {"pid": pid, "window_id": window_id, "interval_s": 0.5, "max_seconds": 12, "until_change": True}))
    t = threading.Thread(target=run_watch, daemon=True)
    t.start()
    time.sleep(3)
    # chaos: type directly via the raw driver (bypasses the gate on purpose)
    raw = DriverClient(["cua-driver"])
    try:
        obs2 = raw.call("get_window_state", {"pid": pid, "window_id": window_id, "include_screenshot": False})
        els = (obs2.get("structuredContent") or {}).get("elements") or []
        ta2 = next((e for e in els if e.get("role") == "AXTextArea"), None)
        if ta2 is not None:
            raw.call("type_text", {"element_index": ta2["element_index"], "snapshot_id": (obs2.get("structuredContent") or {}).get("snapshot_id"),
                                 "text": "ZX", "window_id": window_id, "pid": pid})
    finally:
        raw.close()
    t.join(timeout=15)
    check("watch returns on change with bbox + shot",
          got.get("changed") is True and got.get("bbox") is not None and got.get("screenshot_b64"),
          json.dumps(got)[:240])
    # confirm the chaos type actually landed (separately from the watch)
    after = c.call("verify", {"pid": pid, "window_id": window_id, "check": "contains",
                             "element_index": ta["element_index"], "value": "ZX"})
    check("chaos type landed (test sanity)", after.get("ok") is True, json.dumps(after)[:160])

    # 10. doctor proxy
    doc = c.call("doctor", {})
    check("doctor proxy ok", doc.get("ok") is True, str(doc)[:120])

    # cleanup: save the test's document to /tmp (so the quit has no save prompt),
    # close every leftover window (the suite's own, normalized in 2b), then quit
    # the app via the gated act WITH confirmation (proves the confirm path live)
    # and verify the window AND the process are actually gone.
    raw = DriverClient(["cua-driver"])
    try:
        def _save_and_verify() -> bool:
            doc = next((w for w in _windows_for(raw, pid) if w.get("window_id") == window_id), None)
            if doc is None:
                return False
            try:
                raw.call("click", {"pid": pid, "window_id": window_id,
                                   "x": doc["bounds"]["width"] / 2, "y": doc["bounds"]["height"] / 2,
                                   "delivery_mode": "foreground"})
            except Exception:  # noqa: BLE001
                pass
            time.sleep(0.8)
            subprocess.run(["osascript", "-e",
                            'tell application "TextEdit" to save front document in POSIX file "/tmp/cu-guard-clean.rtf"'],
                           capture_output=True)
            try:
                with open("/tmp/cu-guard-clean.rtf", "rb") as fh:
                    return b"cu-guard" in fh.read()
            except OSError:
                return False

        if not _save_and_verify():
            # front wasn't our doc: close leftovers, then try once more
            for w in [w for w in _windows_for(raw, pid) if w["window_id"] != window_id]:
                _close_window(raw, w)
            time.sleep(1.0)
            _save_and_verify()
        for w in [w for w in _windows_for(raw, pid) if w["window_id"] != window_id]:
            _close_window(raw, w)
        time.sleep(1.0)
        q = c.call("act", {"action": "press_key", "pid": pid, "window_id": window_id,
                           "key": "q", "modifiers": ["cmd"], "confirm": True})
        if not q.get("ok"):
            q = c.call("act", {"action": "press_key", "pid": pid, "window_id": window_id,
                               "key": "q", "modifiers": ["cmd"], "confirm": True})
        check("act with confirmed cmd+q quits app", q.get("ok") is True,
              json.dumps(q.get("verification")) + " " + str(q.get("error"))[:120])
        time.sleep(1.5)
        left = _windows_for(raw, pid)
        check("TextEdit gone after confirmed quit", not left, f"windows left: {[w.get('window_id') for w in left]}")
        check("TextEdit process gone after confirmed quit", not _pid_alive(pid), f"pid {pid} still alive")
        if left or _pid_alive(pid):
            # last resort: close whatever remains (all leftovers/our saved doc), re-check
            for w in list(_windows_for(raw, pid)):
                _close_window(raw, w)
            time.sleep(1.5)
            check("TextEdit gone after closing remaining windows", not _windows_for(raw, pid),
                  f"windows left: {[w.get('window_id') for w in _windows_for(raw, pid)]}")
    finally:
        raw.close()

    c.p.terminate()
    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
```

And the root-cause fix in `server.py` — the quit verification that makes trap 3 impossible:

```python
# Quit (cmd+q) is verified only by the window actually disappearing.
# A Save dialog or any other tree change must not count as a quit.
if (action == "press_key"
        and str(args.get("key") or "").lower() == "q"
        and "cmd" in [str(m).lower() for m in (args.get("modifiers") or [])]):
    gone = False
    for _ in range(6):
        try:
            wins = self.driver.call("list_windows", {"pid": pid})
            wl = wins.get("windows") or (wins.get("structuredContent") or {}).get("windows") or []
            alive = any(w.get("pid") == pid for w in wl)
        except Exception:  # noqa: BLE001
            alive = True
        if not alive:
            gone = True
            break
        time.sleep(0.5)
    if gone:
        return {"status": "verified", "evidence": "window gone after cmd+q", "snapshot_id": None}
    return {"status": "unverifiable",
            "evidence": "app still running after cmd+q (save prompt or window present)",
            "snapshot_id": None}
```

(The full 889-line `server.py` is in the repo; the above is the hinge — the one place where "verified" had to mean "the window is gone".)

## What I would tell an agent

1. Plan before you post. `plan` is a dry-run; if it says `requires_confirmation`, ask the user, then retry with `confirm=true`.
2. Never treat an act response as evidence. Read the `verification` block; `unverifiable` is not success.
3. Re-observe before element-indexed actions when the snapshot may be stale; stale tokens are re-resolved or refused, never retried blind.
4. Background first. The pointer should not move unless you need it to; foreground is an escalation, and the server escalates once on its own for unverifiable clicks/presses/values.
5. Never type into or read password fields. Stop and ask the user.
6. Ground on AX and the screenshot; the tree lies on some surfaces (Electron echoes, virtualized rows).
7. `fast` is for one-step, unambiguous commands; it refuses destructive key combos — use `act` + `confirm` for those.
8. `watch` returns only on a real change; if you need a specific assertion, use `verify`.
9. When cleanup involves an app, verify the process is gone, not just the window — a Save dialog is not a quit.
10. If a check is tautological, it is not a check. Fix the assertion or delete the test.

## What this does not cover

- **Voice-triggered actuation.** Hermes has STT/TTS configured, but "say it and it clicks" needs a voice trigger feeding an agent turn — a Hermes surface, not this server.
- **A visual overlay/plan card.** The functional equivalent is the plan/act/verify transcript plus `watch`; an overlay needs a human eye to judge, so I did not ship one blind.
- **A decision model.** freefall has its own planner; Hermes' in-context planning is stronger, so the "brain" is the agent, not a bundled model.
- **Web DOM verification.** AX is not proof for rendered DOM; for web forms that matter, use the browser's own tooling/DOM access. The server reports `unverifiable` rather than guessing.

## Links

- Code: [github.com/kliewerdaniel/cu-guard](https://github.com/kliewerdaniel/cu-guard) (MIT) — the server, the full harness, the skill, and the README.
- The harness source is embedded above; the repo is the canonical copy.
- [freefall](https://github.com/walidboulanouar/freefall) — the macOS voice + screen agent this replicates the client/brain split of.
- `cua-driver` — the underlying client (AX, CGEvent, capture) that `cu-guard` wraps.

The repo links back to this post, and this post links to the repo; both are the same claim: the gate and the verify step are the product, and the tests are what make them real.