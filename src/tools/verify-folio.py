"""Browser checks for the built portfolio. Requires Python Playwright and Chromium."""

import os
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ORIGIN = os.environ.get("ORIGIN", "http://localhost:3000").rstrip("/")
PROJECTS = (
    "erp", "shipping", "takt-simulator", "notice-workbench", "excel-dashboard",
    "ops-platform", "six-sigma-study", "hulunguard", "data-pocket-lab",
)


def visit(page, path):
    response = page.goto(ORIGIN + path, wait_until="domcontentloaded", timeout=75000)
    assert response and response.ok, (path, response and response.status)


def station(page, number):
    page.wait_for_selector(f'#factory[data-stop="{number}"][data-moving=false]')


def camera(page):
    visit(page, "/?lang=en&station=takt")
    page.wait_for_selector("[data-chapters-guided]")
    station(page, 1)
    page.wait_for_selector("[data-travel=standby] video", state="attached")
    page.keyboard.press("PageDown")
    page.wait_for_function('document.querySelector("[data-travel=active] video")?.currentTime > .12')
    frame = page.locator("[data-travel=active] video").element_handle()
    page.locator("header [data-project-room]").first.click()
    page.wait_for_selector("dialog[open] [data-project]")
    at = frame.evaluate("v=>v.currentTime")
    assert frame.evaluate("v=>v.paused && v.isConnected")
    page.keyboard.press("Escape")
    page.wait_for_selector("dialog[open]", state="detached")
    assert frame.evaluate("(v,t)=>v.isConnected && v.currentTime >= t-.01", at)
    station(page, 2)
    # Focus is on the trigger in the header. The next key must move the camera.
    page.keyboard.press("PageDown")
    station(page, 3)
    assert page.evaluate("scrollY < 5")
    print("Camera, resume and keyboard handoff passed")


def projects(page, lang):
    visit(page, f"/?lang={lang}#work")
    page.wait_for_selector("#work [role=tab]")
    page.wait_for_function("document.querySelector('#work').getBoundingClientRect().top < 135")
    page.evaluate("document.documentElement.dataset.testVisit='retained'")
    page.locator("header [data-project-room]").first.click()
    total = 0
    for project in PROJECTS:
        card = page.locator(f'dialog[open] [data-project="{project}"]')
        card.locator("h1").wait_for()
        assert urlsplit(page.url).path == "/projects/" + project
        assert card.evaluate("e=>e.scrollWidth<=e.clientWidth+2")
        scenarios = card.locator("button[aria-pressed]")
        assert scenarios.count() > 1
        seen = set()
        for button in scenarios.all():
            button.click()
            assert button.get_attribute("aria-pressed") == "true"
            seen.add(card.locator("[aria-live]").inner_text())
        assert len(seen) == scenarios.count(), project
        total += len(seen)
        card.locator("footer a").last.click()
    page.locator("dialog [data-project=erp] h1").wait_for()
    page.go_back(wait_until="commit")
    page.wait_for_selector("dialog", state="detached")
    assert page.evaluate("document.documentElement.dataset.testVisit === 'retained'")
    assert page.evaluate("document.documentElement.style.overflow!=='hidden'")
    page.go_forward(wait_until="commit")
    page.locator("dialog [data-project=erp] h1").wait_for()
    page.locator("[data-project-close]").click()
    page.wait_for_selector("dialog", state="detached")
    print(lang, len(PROJECTS), "projects and", total, "scenarios passed")


def voyage(page, lang):
    page.locator("header [data-index-open]").click()
    page.locator("dialog [data-index-dest=shipping]").click()
    page.wait_for_selector("dialog[open]", state="detached")
    assert urlsplit(page.url).fragment == "shipping"
    page.wait_for_function("Math.abs(document.querySelector('#shipping').getBoundingClientRect().top) < 130")
    page.wait_for_function("""() => document.querySelector("#shipping [data-terminal]")?.naturalWidth > 0""")
    page.wait_for_selector("#shipping [data-chart-camera]")
    page.wait_for_function("""() => {
        const map = document.querySelector("#shipping [data-terminal]").getBoundingClientRect()
        const route = document.querySelector("#shipping [data-chart-camera]").getScreenCTM()
        return map.width > 0 && Math.max(Math.abs(route.e - map.left), Math.abs(route.f - map.top),
            Math.abs(route.a * 1000 - map.width), Math.abs(route.d * 562.5 - map.height)) < 1.25
    }""")
    assert page.locator("#shipping [data-ship] image").get_attribute("href")
    print(lang, "harbour and route alignment passed")


def study(page, lang):
    visit(page, f"/?lang={lang}#study")
    page.wait_for_selector("header[data-reading]")
    page.wait_for_function("document.querySelector('#study').getBoundingClientRect().top < 120")
    buttons = page.locator("#study button[data-pending]")
    assert buttons.count() == 5
    page.wait_for_function("""() =>
        [...document.querySelectorAll('#study button img')].filter(i => i.naturalWidth).length === 5""")
    buttons.first.focus()
    page.keyboard.press("ArrowRight")
    card = page.locator('#study figure[data-angle="1"]')
    card.locator('figcaption a[data-project-room="takt-simulator"]').click()
    page.locator('dialog[open] [data-project="takt-simulator"] h1').wait_for()
    page.locator("dialog [data-project-close]").click()
    page.wait_for_selector("dialog", state="detached")
    assert card.count() == 1
    buttons.first.click()
    page.locator('#study figure[data-angle="0"] input[type="range"]').wait_for()
    print(lang, "camera thumbnails and return to the selected angle passed")


def navigation(page, lang):
    page.locator("header [data-index-open]").click()
    page.wait_for_selector("dialog[open]")
    assert page.locator("[data-index-dest]").count() == 15
    page.locator("[data-index-dest=contact]").click()
    page.wait_for_selector("dialog", state="detached")
    page.wait_for_function("""()=>{
      const e=document.querySelector("#contact");
      return e.getBoundingClientRect().top < innerHeight*.3 &&
        document.documentElement.style.overflow!=="hidden";
    }""")
    assert page.locator('#contact a[href^="mailto:"]').count() == 1
    assert page.locator('#contact a[href*="github.com/"]').count() == 1
    assert page.evaluate("document.documentElement.dataset.testVisit === 'retained'")
    visit(page, f"/projects/takt-simulator?lang={lang}&sample=3")
    page.locator('[data-project="takt-simulator"] h1').wait_for()
    assert page.locator("button[aria-pressed]").nth(2).get_attribute("aria-pressed") == "true"
    visit(page, f"/case-studies?lang={lang}")
    page.locator("main h1").wait_for()
    cases = page.locator('main > a[href*="/case-studies/"]').evaluate_all(
        "links => links.map(a=>a.pathname+a.search)"
    )
    assert len(set(cases)) == 3
    for url in cases:
        visit(page, url)
        page.locator("article h1").wait_for()
        assert page.locator("main").get_attribute("lang").startswith(lang)
        assert page.locator('article a[href^="/projects/"]').count()
    visit(page, f"/cinematic-lab/folio/notice?lang={lang}&reader=work")
    page.wait_for_selector("#top[data-scene=cover]")
    print(lang, "contact, shared sample, cases and notice passed")


def check(browser, lang, mobile):
    page = browser.new_page(
        viewport={"width": 390, "height": 844} if mobile else {"width": 1366, "height": 768},
        has_touch=mobile, is_mobile=mobile,
        reduced_motion="reduce" if mobile else "no-preference",
    )
    page.set_default_timeout(28000)
    issues = []
    page.on("pageerror", lambda e: issues.append(str(e)))
    page.on("response", lambda r: issues.append((r.status, r.url))
            if r.status >= 400 and r.url.startswith(ORIGIN + "/") else None)
    try:
        if not mobile:
            camera(page)
        projects(page, lang)
        navigation(page, lang)
        study(page, lang)
        voyage(page, lang)
        assert not issues, issues
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as p:
        with p.chromium.launch(
            channel=os.environ.get("BROWSER_CHANNEL") or None, headless=True,
            args=["--mute-audio", "--disable-gpu", "--no-first-run",
                  "--disable-background-networking", "--renderer-process-limit=2"],
        ) as chromium:
            check(chromium, "en", False)
            check(chromium, "zh", True)
