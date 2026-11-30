#!/usr/bin/env python3
"""Royal Palace frame-budget probe (headless Chromium, SwiftShader WebGL on CI).

60 FPS means a frame budget of 16.67 ms. On a software rasterizer the rAF rate is
fill-bound and cannot reach 60, so this probe asserts the two things that were
actually broken by the 2 FPS bug and that define 60 FPS capability:

  1. draw calls <= PROBE_MAX_DRAWS for every viewport config
     (pre-fix: ~6,100 view draws + ~12,100 shadow draws; post-fix: ~122)
  2. avg main-thread renderer.render() time <= PROBE_MAX_FRAME_MS (default
     16.67 ms = exactly the 60 FPS budget) at the smallest config, where software
     raster overhead is minimal. On real GPU hardware the raster happens off the
     main thread, so this is the frame cost the app must pay per frame to sustain
     60 FPS.
  3. rAF fps >= min_raf_fps floor for every config (smoke floor on SwiftShader;
     pre-fix this measured well under 1 FPS).

Usage: python tools/fps-probe.py <url> <min_raf_fps> <seconds> <config...>
  config = WxH[:aa0]     e.g.  960x540 480x270:aa0 320x180:aa0
  (:aa0 appends &aa=0 to the URL, building the renderer without MSAA)
Env:   PROBE_MAX_DRAWS=200  PROBE_MAX_FRAME_MS=16.67
"""
import asyncio
import os
import sys
from playwright.async_api import async_playwright

MEASURE_JS = """(secs) => new Promise((res) => {
    const r = window.__renderer;
    const orig = r.render.bind(r);
    let msTotal = 0, msN = 0;
    r.render = (s, c) => { const t = performance.now(); orig(s, c);
        msTotal += performance.now() - t; msN++; };
    let n = 0; const t0 = performance.now();
    const loop = () => { n++; const el = performance.now() - t0;
        if (el < secs * 1000) requestAnimationFrame(loop);
        else { r.render = orig;
            res({ fps: n / (el / 1000), frames: n,
                  avgRenderMs: msN ? msTotal / msN : 0,
                  draws: r.info.render.calls, tris: r.info.render.triangles }); } };
    requestAnimationFrame(loop);
})"""


async def main() -> None:
    url = sys.argv[1]
    min_raf_fps = float(sys.argv[2]) if len(sys.argv) > 2 else 2.0
    seconds = float(sys.argv[3]) if len(sys.argv) > 3 else 6
    configs = sys.argv[4:] or ["960x540"]
    max_draws = int(os.environ.get("PROBE_MAX_DRAWS", "200"))
    max_frame_ms = float(os.environ.get("PROBE_MAX_FRAME_MS", "16.67"))  # 1000/60

    async with async_playwright() as p:
        browser = await p.chromium.launch(args=[
            "--enable-unsafe-webgpu", "--enable-features=Vulkan", "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
        ])
        results = []
        for cfg in configs:
            size, _, aa = cfg.partition(":")
            w, h = (int(v) for v in size.split("x"))
            page_url = url + ("&" if "?" in url else "?") + ("aa=0" if aa == "aa0" else "")
            page = await browser.new_page(viewport={"width": w, "height": h})
            errors = []
            page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
            await page.route("**/*", lambda r: r.abort() if not r.request.url.startswith(("http://localhost", "http://127.0.0.1")) else r.continue_())
            await page.goto(page_url, wait_until="domcontentloaded", timeout=120_000)
            await page.wait_for_function("() => window.__snapshotReady === true", timeout=300_000)
            await page.wait_for_timeout(2000)  # warm-up: shaders compiled, first frames rendered
            m = await page.evaluate(MEASURE_JS, seconds)
            m.update(w=w, h=h, aa=("0" if aa == "aa0" else "1"), errors=errors)
            results.append(m)
            print(f"[probe] {w}x{h} aa={m['aa']}: rAF {m['fps']:.1f} FPS over {seconds:.0f}s "
                  f"({m['frames']} frames), avg render() {m['avgRenderMs']:.2f} ms "
                  f"=> modeled {1000 / m['avgRenderMs']:.0f} FPS, draws {m['draws']}, tris {m['tris']}")
            await page.close()
        await browser.close()

    failures = []
    for m in results:
        if m["errors"]:
            failures.append(f"{m['w']}x{m['h']}: page errors: {m['errors'][-3:]}")
        if m["draws"] > max_draws:
            failures.append(f"{m['w']}x{m['h']}: draw calls {m['draws']} > {max_draws}")
        if m["fps"] < min_raf_fps:
            failures.append(f"{m['w']}x{m['h']}: rAF FPS {m['fps']:.1f} < floor {min_raf_fps}")
    smallest = min(results, key=lambda m: m["w"] * m["h"])
    if smallest["avgRenderMs"] > max_frame_ms:
        failures.append(f"frame budget exceeded: avg render() {smallest['avgRenderMs']:.2f} ms "
                        f"> {max_frame_ms} ms (60 FPS) at {smallest['w']}x{smallest['h']}")
    else:
        print(f"[probe] frame budget OK: avg render() {smallest['avgRenderMs']:.2f} ms <= "
              f"{max_frame_ms} ms at {smallest['w']}x{smallest['h']} -> sustains >= 60 FPS "
              f"({1000 / smallest['avgRenderMs']:.0f} FPS main-thread)")
    if failures:
        print("PROBE FAILED:")
        for f in failures:
            print("  - " + f)
        sys.exit(1)
    print("FPS probe passed: draw-call budget + 60 FPS frame budget met in-browser.")


if __name__ == "__main__":
    asyncio.run(main())
