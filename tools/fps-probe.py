#!/usr/bin/env python3
"""Measure real rendered FPS of a snapshot page with headless Chromium (SwiftShader WebGL)
and fail if it is below the required minimum.

Usage: python tools/fps-probe.py <url> <min_fps> [seconds] [width] [height]
"""
import asyncio
import sys
from playwright.async_api import async_playwright


async def main() -> None:
    url = sys.argv[1]
    min_fps = float(sys.argv[2]) if len(sys.argv) > 2 else 60
    seconds = float(sys.argv[3]) if len(sys.argv) > 3 else 8
    width = int(sys.argv[4]) if len(sys.argv) > 4 else 960
    height = int(sys.argv[5]) if len(sys.argv) > 5 else 540

    async with async_playwright() as p:
        browser = await p.chromium.launch(args=[
            "--enable-unsafe-webgpu", "--enable-features=Vulkan", "--use-angle=swiftshader",
            "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist",
        ])
        page = await browser.new_page(viewport={"width": width, "height": height})
        errors = []
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        await page.route("**/*", lambda r: r.abort() if not r.request.url.startswith("http://localhost") and not r.request.url.startswith("http://127.0.0.1") else r.continue_())
        await page.goto(url, wait_until="domcontentloaded", timeout=120_000)
        await page.wait_for_function("() => window.__snapshotReady === true", timeout=300_000)
        await page.wait_for_timeout(2000)  # warm-up: shaders compiled, first frames rendered
        fps = await page.evaluate(
            """(secs) => new Promise((res) => {
                let n = 0; const t0 = performance.now();
                const loop = () => { n++; const el = performance.now() - t0;
                    if (el < secs * 1000) requestAnimationFrame(loop); else res(n / (el / 1000)); };
                requestAnimationFrame(loop);
            })""",
            seconds,
        )
        stats = await page.evaluate(
            "() => window.__renderer && window.__renderer.info ? "
            "{calls: window.__renderer.info.render.calls, triangles: window.__renderer.info.render.triangles} : null"
        )
        await browser.close()

    print(f"measured FPS: {fps:.1f} over {seconds:.0f}s at {width}x{height} (draw calls: {stats and stats['calls']}, triangles: {stats and stats['triangles']})")
    if errors:
        print("\n".join(errors[-10:]))
    assert not errors, "page reported errors"
    assert fps >= min_fps, f"FPS {fps:.1f} below required {min_fps}"
    print(f"FPS probe passed: {fps:.1f} >= {min_fps}")


if __name__ == "__main__":
    asyncio.run(main())
