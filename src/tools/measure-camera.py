"""Cold factory tour. Report native video starvation separately from paint cadence."""
import argparse
from collections import defaultdict
import os
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


PROBE = r"""
(() => {
  const report = window.tourBuffer = { events: [], input: [] };
  const now = () => Math.round(performance.now());
  for (const action of ['click', 'wheel'])
    addEventListener(action, () => report.input.push(now()), { capture: true });
  for (const kind of ['loadstart','progress','loadeddata','canplay','canplaythrough','suspend','play','playing','waiting','stalled','error','ended','seeking','pause']) {
    document.addEventListener(kind, e => {
      const v = e.target;
      if (v.tagName !== 'VIDEO' || !v.closest('[data-arrival], [data-travel]')) return;
      const file = (v.dataset.reelSrc || v.currentSrc || v.src).split('/').slice(-2).join('/').split('?')[0];
      if (!file) return;
      const q = v.getVideoPlaybackQuality();
      const ranges = v.buffered;
      const lead = ranges.length ? ranges.end(ranges.length-1) - v.currentTime : 0;
      report.events.push({ kind, file, t:now(), requested:Number(v.dataset.requestedAt)||now(), at:Math.round(v.currentTime * 1000),
        network:v.networkState, ready:v.readyState, lead:Math.round(lead * 1000), frames:q.totalVideoFrames, dropped:q.droppedVideoFrames });
    }, true);
  }
})()
"""


def measure(args):
    flags = ["--mute-audio", "--no-first-run", "--disable-background-networking"]
    if args.software:
        flags.append("--disable-gpu")
    with sync_playwright() as pw, pw.chromium.launch(
        channel=args.browser, headless=True, args=flags
    ) as browser:
        page = browser.new_page(viewport={"width":1440,"height":900}, reduced_motion="no-preference")
        page.set_default_timeout(45000)
        page.add_init_script(PROBE)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        if args.mbps:
            cdp = page.context.new_cdp_session(page)
            cdp.send("Network.enable")
            cdp.send("Network.emulateNetworkConditions", {
                "offline":False, "latency":args.latency, "downloadThroughput":int(args.mbps * 125000),
                "uploadThroughput":1500000, "connectionType":"cellular4g",
            })
        page.goto(args.origin.rstrip("/")+"/", wait_until="domcontentloaded", timeout=90000)
        lang = page.get_by_role("button",name="中文" if args.lang=="zh" else "English",exact=True)
        if not args.immediate:
            page.wait_for_function("!!document.querySelector('[data-arrival] video')?.dataset.reelSrc")
        lang.hover()
        lang.click()
        page.mouse.move(700,510)
        sequence = ["intro-0"]
        try:
            def landed(n):
                page.wait_for_selector(f'#factory[data-welcome="false"][data-moving="false"][data-stop="{n}"]')
                page.wait_for_function("!document.querySelector('[data-arrival]')")
                page.wait_for_timeout(args.rest)
            landed(0)
            for i in range(args.steps):
                sequence.append(f"move-{i}")
                page.mouse.wheel(0,116)
                landed(i+1)
            if args.reverse:
                for i in reversed(range(args.steps)):
                    sequence.append(f"back-{i}")
                    page.mouse.wheel(0,-116)
                    landed(i)
        finally:
            data = page.evaluate("window.tourBuffer")
            # A native form submission before hydration opens a new
            # document. Its navigation start replaces the lost click.
            if not data["input"] or len(data["input"])==len(sequence)-1:
                data["input"].insert(0,0)
            if args.trace:
                print("Gestures",data["input"])
                for event in data['events']:
                    print(event["t"],event["kind"],event["file"],event["at"],event["lead"],event["network"],event["ready"])
            rows = defaultdict(list)
            for r in data["events"]:
                rows[urlsplit(r["file"]).path.split("/")[-1].split(".")[0]].append(r)
            print("clip | request vs gesture | start | lead | mid-shot waits | dropped/decoded")
            for i, key in enumerate(sequence):
                events = rows[key]
                first = next((r for r in events if r["kind"]=="playing"), None)
                end = next((r for r in events if r["kind"]=="ended"), None)
                if not (first and end) or i>=len(data["input"]):
                    errors.append(key + " missing playback or end")
                    continue
                gesture = data["input"][i]
                wait = None
                pauses = []
                for r in events:
                    if r["t"]<=first["t"]:
                        continue
                    if r["kind"] == "waiting":
                        wait = r["t"]
                    if r["kind"] == "playing" and wait is not None:
                        pauses.append(r["t"] - wait)
                        wait = None
                print(f'{first["file"]} | {events[0]["requested"]-gesture:+} ms | {first["t"]-gesture} ms | '
                      f'{first["lead"]} ms | {pauses} ms | {end["dropped"]}/{end["frames"]}')
                if max(pauses, default=0) > args.max_wait:
                    errors.append(f"{key} waited {max(pauses)} ms after starting")
                if any(r["kind"] in ("seeking","error") for r in events):
                    errors.append(key + " unexpected seek or media error")
        if errors:
            raise RuntimeError(errors)


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--origin",default=os.getenv("ORIGIN","http://localhost:3000"))
    p.add_argument("--browser",default=os.getenv("BROWSER_CHANNEL"))
    p.add_argument("--lang",choices=["zh","en"],default="zh")
    p.add_argument("--steps",type=int,choices=range(1,5),default=4)
    p.add_argument("--reverse",action="store_true")
    p.add_argument("--software",action="store_true")
    p.add_argument("--trace",action="store_true")
    p.add_argument("--immediate",action="store_true",help="Click as soon as the server form is visible")
    p.add_argument("--rest",type=int,default=600,help="ms at each station before the next demand")
    p.add_argument("--mbps",type=float,default=0,help="Mbps; 0 means the real connection")
    p.add_argument("--latency",type=int,default=95)
    p.add_argument("--max-wait",type=int,default=40,help="maximum mid-shot wait in ms")
    measure(p.parse_args())
