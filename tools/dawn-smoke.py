"""Optional browser integration test. Run with Python Playwright + Chromium.
No network other than the temporary loopback game server is required.
This is accelerated coverage of the episode state machine, NOT a timed run.
"""
from functools import partial
from pathlib import Path
from shutil import which
from threading import Thread
from playwright.sync_api import sync_playwright
from serve import Assets, GameServer, ROOT


class Quiet(Assets):
    def log_message(self, *_):
        pass


def check(browser, url, mobile=False):
    page = browser.new_page(
        viewport={"width": 844, "height": 390} if mobile else {"width": 960, "height": 540},
        is_mobile=mobile, has_touch=mobile,
    )
    errors = []
    page.on("pageerror", lambda error: errors.append(error.stack))
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    # Leave UI scheduling alone. Drive the 3D engine explicitly to avoid a
    # dependency on the CI machine's GPU speed.
    page.add_init_script("""const nativeFrame = window.requestAnimationFrame;
        window.requestAnimationFrame = fn => fn.name === 'frame' ? 0 : nativeFrame(fn)""")
    evaluate = page.evaluate
    page.goto(url, wait_until="load")
    evaluate("frame(performance.now())")
    assert evaluate("fieldOnly && expedition.dawn && !rangeSystems")
    start = page.locator("#campaign")
    if mobile:
        start.tap()
    else:
        start.click()
    page.wait_for_function("run && expedition.film.active")
    evaluate("expedition.film.direct(5.3);frame(performance.now())")
    assert evaluate("expedition.data.activeTime===0 && expedition.actors.length===3")
    if mobile:
        page.locator("#skipDawn").tap()
        page.locator("#dawnMap").tap()
        assert page.locator("#dawnAtlas").is_visible()
        page.locator("#closeDawn").tap()
        evaluate("expedition.puzzle(DawnRoute.byId.lamp)")
        for k in "111":
            page.locator('[data-n="'+k+'"]').tap()
        assert evaluate("expedition.overlay")
        for k in "417":
            page.locator('[data-n="'+k+'"]').tap()
        assert not evaluate("expedition.overlay")
        page.set_viewport_size({"width": 390, "height": 844})
        evaluate("frame(performance.now())")
        assert page.locator("#fire").is_visible()
    else:
        evaluate("expedition.film.skip()")
        assert evaluate("kit.rifle===false && sidearm && expedition.actors.length===2")
        evaluate("""()=>{keys.KeyW=true;for(let i=0;i<88;i++)simulate(.05);keys.KeyW=false}""")
        assert evaluate("expedition.data.done.mouth && expedition.read().done.mouth")
        evaluate("finish('pause')")
        checkpoint = evaluate("expedition.read().z")
        page.reload(wait_until="load")
        page.locator("#start").click()
        page.wait_for_function("run && !expedition.film.active")
        assert evaluate("c.position.z") == checkpoint, (evaluate("c.position.z"), checkpoint)
        script = (Path(__file__).resolve().parents[1] / "tests" / "dawn-browser.js").read_text()
        summary = evaluate(script)
        assert summary["mode"] == "won" and summary["main"] == 54 and summary["extra"] == 12
        print(summary)
        page.add_init_script("localStorage.clear()")
        for scenario in ["world", "handling", "patrol"]:
            # Start each scenario in isolation without carrying mission flags,
            # encounter state or ammunition across fixtures.
            page.reload(wait_until="load")
            page.locator("#campaign").click()
            page.wait_for_function("run && expedition.film.active")
            evaluate("expedition.film.skip()")
            path = Path(__file__).resolve().parents[1] / "tests" / f"dawn-{scenario}-browser.js"
            print(scenario, evaluate(path.read_text()))
    assert not errors, errors[:4]
    page.close()


if __name__ == "__main__":
    handler = partial(Quiet, directory=str(ROOT))
    with GameServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=which("chromium"),
            args=["--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
        try:
            for mobile in [False, True]:
                check(browser, f"http://127.0.0.1:{server.server_port}/?episode=1", mobile)
            print("Desktop and touch browser checks passed")
        finally:
            browser.close()
            server.shutdown()
