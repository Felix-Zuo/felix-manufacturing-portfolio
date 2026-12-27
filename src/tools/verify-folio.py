"""Browser checks for the built portfolio. Requires Python Playwright and Chromium."""

import os
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright


ORIGIN = os.environ.get("ORIGIN", "http://localhost:3000").rstrip("/")
EXHIBITS = (
    "takt-simulator", "notice-workbench", "excel-dashboard", "ops-platform",
    "data-pocket-lab", "hulunguard", "six-sigma-study",
)
PROJECTS = ("erp", "shipping", *EXHIBITS)
CHAPTERS = [
    "factory", "programs", "hub", "revision", "markets", "methods",
    "erp", "receipt", "stocktake", "shipping", "landfall", "simulation", "trials",
    "notice-desk", "reports", "release", "assembly", "verification", "reader",
    "profile", "experience", "study", "contact",
]


def visit(page, path):
    old = urlsplit(page.url)
    response = page.goto(ORIGIN + path, wait_until="domcontentloaded", timeout=75000)
    if response is None:  # A same-document fragment change does not hit the server.
        new = urlsplit(page.url)
        assert new.fragment and new[:4] == old[:4] and new == urlsplit(ORIGIN + path), path
    else:
        assert response.ok, (path, response.status)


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
    page.keyboard.press("PageDown")
    station(page, 4)
    # The drawing on the desk represents a link. An SVG link with
    # pointer-events:all can intercept the whole page even at zero opacity.
    page.evaluate("""() => {
        const root=document.querySelector("[data-chapters-guided]");
        const hotspot=document.querySelector("#factory [data-surface] polygon");
        const hit=()=>{
            const r=hotspot.getBoundingClientRect();
            return !!document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest("[data-surface]");
        };
        window.monitorHits={before:hit(),inside:[]};
        root.addEventListener("folio-camera",function sample(e){
            if(root.dataset.lens!=="monitor")return;
            const progress=e.detail/(innerHeight-document.querySelector('header').offsetHeight);
            if(progress>.4 && progress<.68){
                window.monitorHits.inside.push(hit());
                root.removeEventListener("folio-camera",sample);
            }
        });
    }""")
    page.mouse.wheel(0, 118)
    page.wait_for_function("scrollY>10 && document.querySelector('[data-chapters-guided]').dataset.chapterPhase==='rest'")
    assert page.evaluate("monitorHits") == {"before": True, "inside": [False]}
    page.mouse.wheel(0, -118)
    page.wait_for_function("scrollY<5 && document.querySelector('[data-chapters-guided]').dataset.chapterPhase==='rest'")
    assert page.locator("#factory [data-surface]").evaluate("el=>getComputedStyle(el).pointerEvents!=='none'")
    print("Camera, resume, keyboard handoff and monitor hit areas passed")


def build_week(page, lang):
    visit(page, f"/?lang={lang}#methods")
    week = page.locator("#methods [data-schedule]")
    week.wait_for()
    controls = week.locator("button[aria-pressed]")
    assert controls.count() == 5
    assert week.get_attribute("data-schedule") == "16"
    output = week.locator('[role="status"]')
    assert "120" in output.inner_text()
    assert week.locator("svg[data-gantt] > rect").count() == 5
    notes = set()
    for i in (0, 1, 2, 4, 3):
        button = controls.nth(i)
        button.click()
        key = f"2026-04-{13+i}"
        assert output.locator("time").get_attribute("datetime") == key
        assert button.get_attribute("aria-pressed") == "true"
        notes.add(output.locator("span").inner_text())
    assert len(notes) == 5
    print(lang, "planning dates and handoffs passed")


def projects(page, lang):
    visit(page, f"/?lang={lang}#work")
    page.wait_for_selector("#work [data-exhibit=takt-simulator]")
    page.wait_for_selector("header[data-reading]")
    cards = page.locator("[data-exhibit]")
    assert tuple(cards.evaluate_all("els=>els.map(e=>e.dataset.exhibit)")) == EXHIBITS
    assert not cards.locator("[role=tab]").count()
    for card, project in zip(cards.all(), EXHIBITS):
        assert card.locator("h2").inner_text().strip()
        assert card.locator("[data-artwork] > :first-child").is_visible()
        if project == "ops-platform":
            # The release decision is next to the order, linked to the tag.
            assert card.locator("[data-artwork]").get_attribute("aria-describedby") == "release-decision"
            assert "OP-40" in card.locator("#release-decision").inner_text()
        else:
            assert card.locator("[data-artwork] figcaption").inner_text().strip()
        assert card.locator(f'[data-project-room="{project}"]').count() == 1
        assert card.evaluate("e=>e.scrollWidth<=e.clientWidth+2"), project
    page.wait_for_function("document.querySelector('#work').getBoundingClientRect().top < 135")
    page.evaluate("document.documentElement.dataset.testVisit='retained'")
    page.locator('header [data-project-room="takt-simulator"]').first.click()
    total = 0
    for project in PROJECTS[2:] + PROJECTS[:2]:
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
    page.locator("dialog [data-project=takt-simulator] h1").wait_for()
    page.go_back(wait_until="commit")
    page.wait_for_selector("dialog", state="detached")
    assert page.evaluate("document.documentElement.dataset.testVisit === 'retained'")
    assert page.evaluate("document.documentElement.style.overflow!=='hidden'")
    page.go_forward(wait_until="commit")
    page.locator("dialog [data-project=takt-simulator] h1").wait_for()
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
    links = page.locator("[data-index-dest]")
    assert links.evaluate_all("list=>list.map(a=>a.dataset.indexDest)") == CHAPTERS
    # The optional index must follow the same order as the scrolled page.
    assert links.evaluate_all("list=>list.slice(1).map(a=>a.dataset.indexDest)") == page.locator(
        "[data-chapter-stop]"
    ).evaluate_all("list=>list.map(node=>node.closest('[data-plane],section[id],footer[id]').id||'programs')")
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


def inline_story(page):
    visit(page, "/?lang=en#erp")
    page.wait_for_selector("[data-chapters-guided]")
    page.wait_for_function("Math.abs(document.querySelector('#erp').getBoundingClientRect().top - document.querySelector('header').offsetHeight) < 3")
    page.mouse.move(664, 418)
    # No buttons, project picker or dialog should be needed to see these outcomes.
    names = CHAPTERS[CHAPTERS.index("erp"):]
    displays = page.locator("[data-exhibit]").evaluate_all("els=>els.map(e=>e.id)")
    for i, name in enumerate(names):
        if i:
            page.mouse.wheel(0, 116)
        page.wait_for_function("""id=>{
            const el=document.getElementById(id);
            const y=el.getBoundingClientRect().top-document.querySelector('header').offsetHeight;
            return Math.abs(y)<4 && document.querySelector('[data-chapters-ready]').dataset.chapterPhase==='rest'
        }""", arg=name)
        assert not page.locator("dialog[open], [data-camera-plane]").count(), name
        # A demo must open on this work, with the same sample as the scene.
        if name in {"erp", "stocktake", "shipping"} or name in displays:
            page.wait_for_function("""id=>{
              const link=document.querySelector('#'+id+' a[data-project-room]')
              return link && document.querySelector('header a[data-project-room]')?.href===link.href
            }""", arg=name)
        if name == "erp":
            page.wait_for_selector("#erp [data-late=true]")
        elif name == "receipt":
            assert page.locator("#receipt").get_attribute("data-late") == "true"
            assert all(n in page.locator("#receipt h2").inner_text() for n in ("50", "48"))
            page.wait_for_function("document.querySelector('#receipt [data-pack] img').naturalWidth > 0")
        elif name == "stocktake":
            page.wait_for_selector("#stocktake [data-both=true]")
            assert page.locator("#stocktake li[data-filled=true] img[data-seal-tray]").count() == 2
            page.wait_for_function("Array.from(document.querySelectorAll('#stocktake img[data-seal-tray]')).every(x=>x.complete && x.naturalWidth===1024)")
            assert page.locator("#stocktake [data-project-room]").get_attribute("href").endswith("sample=4")
        elif name == "shipping":
            assert "15:20" in page.locator('#shipping p[aria-hidden=false]').last.inner_text()
            assert "15:20" in page.locator('#shipping [data-port-call="1"]').inner_text()
            notes = page.locator("#shipping [data-advisory]")
            assert notes.count() == 3 and all(note.is_visible() for note in notes.all())
        elif name == "landfall":
            page.wait_for_function("""()=>[...document.querySelectorAll('#landfall time')]
                .map(e=>e.textContent).join('/')==='08:00/15:20'""")
        elif name == "trials":
            assert "90%" in page.locator("#trials dl").inner_text()
        elif name == "notice-desk":
            schedule = page.locator("#notice-desk [data-handover]").inner_text()
            assert all(code in schedule for code in ["A01", "B01", "R3", "R2"])
        elif name == "study":
            assert page.locator("#study input[type=range]").input_value() == "100"
        elif name == "contact":
            assert page.locator('#contact a[href^="mailto:"]').evaluate("el=>el.getBoundingClientRect().bottom<innerHeight")
            assert page.locator("#contact audio").evaluate("el=>el.paused && !el.currentTime")
        else:
            assert page.locator("#" + name).evaluate("el=>el.getBoundingClientRect().bottom<=innerHeight+5"), name
    assert page.evaluate("scrollY+innerHeight>=document.documentElement.scrollHeight-3")
    # A return trip must retain the finished print and release both temporary layers.
    page.mouse.wheel(0, -116)
    page.wait_for_function("""()=>{
      const r = document.querySelector('[data-chapters-ready]')
      return r.dataset.chapterPhase==='rest' && !r.hasAttribute('data-lens')
        && !r.querySelector('[data-arriving],[data-camera-plane]')
        && Math.abs(document.querySelector('#study').getBoundingClientRect().top
          - document.querySelector('header').offsetHeight)<4
    }""")
    assert page.locator("#study input[type=range]").input_value() == "100"
    print("Scroll-only visit from factory ERP through all projects to contact and back to the light table passed")


def hold_frame(page):
    """The film under the word “shift” must respect the reader's pause."""
    visit(page, "/?lang=en#reader")
    page.wait_for_function("""() => {
        const book = document.querySelector("[data-chapters-guided]")
        const page = document.getElementById("reader")
        return book && page && Math.abs(page.getBoundingClientRect().top -
            document.querySelector("header").offsetHeight) < 5 && book.dataset.chapterPhase === "rest"
    }""")
    player = page.locator("#profile video")
    button = page.locator("#profile [data-inline-film] button")
    page.mouse.move(380, 355)

    def turn(d):
        page.mouse.wheel(0, 116 * d)
        page.wait_for_function("document.querySelector('[data-chapters-guided]').dataset.chapterPhase==='travel'")
        page.wait_for_timeout(370)
        assert player.evaluate("el=>el.paused")
        page.wait_for_function("document.querySelector('[data-chapters-guided]').dataset.chapterPhase!=='travel'")
        page.wait_for_timeout(180)

    turn(1)
    page.wait_for_function("""() => {
        const v = document.querySelector("#profile video")
        return !v.paused && v.currentTime > .2 && v.dataset.visible === "true"
    }""")
    button.click()
    page.wait_for_function("document.querySelector('#profile video').paused")
    stamp = player.evaluate("v=>v.currentTime")
    turn(-1)
    turn(1)
    assert player.evaluate("v=>v.paused")
    assert abs(player.evaluate("v=>v.currentTime") - stamp) < .04
    button.click()
    page.wait_for_function("""t => {
        const v = document.querySelector("#profile video")
        return !v.paused && Math.abs(v.currentTime-t)>.05
    }""", arg=stamp)
    print("Book to night shift, match frame, manual pause and resume passed")


def delivery_reply(page, lang):
    # Follow one material receipt through the purchase suggestion and the
    # customer reply. The second count example must remain independent.
    visit(page, f"/?lang={lang}&shot=2#erp")
    page.wait_for_selector('#erp input[value="18"]:checked', state="attached")
    for day, short, shot in ((15, False, "signoff"), (18, True, "late")):
        option = page.locator(f'#erp label:has(input[value="{day}"])')
        option.click()
        page.wait_for_selector(f'#erp input[value="{day}"]:checked', state="attached")
        page.wait_for_selector(f'#receipt[data-late="{str(short).lower()}"]', state="attached")
        page.wait_for_selector(f'#profile [data-reply="{day}"]', state="attached")
        page.wait_for_selector(f'#profile [data-inline-film="{shot}"]', state="attached")
        reply = page.locator("#profile [data-reply] p").text_content()
        assert ("48" if short else "15") in reply, reply
    print(lang, "Both ERP delivery dates reach the corresponding reply and camera")


def count_cards(page, lang):
    visit(page, f"/?lang={lang}#stocktake")
    page.wait_for_selector('header [data-project-room="erp"][href$="sample=4"]')
    page.locator('header [data-project-room]').first.click()
    today = page.locator('dialog[open] [data-project="erp"]')
    today.locator('button[aria-pressed="true"]').wait_for()
    options = today.locator("button[aria-pressed]")
    assert options.count() == 4 and options.nth(3).get_attribute("aria-pressed") == "true"
    options.nth(2).click()
    assert "54" in today.locator("[aria-live]").inner_text()
    today.locator("a[data-chapter-return]").last.click()
    page.wait_for_selector("dialog", state="detached")
    page.wait_for_selector("#stocktake [data-both=false]")
    assert urlsplit(page.url).fragment == "stocktake"
    page.wait_for_function("Math.abs(document.getElementById('stocktake').getBoundingClientRect().top - document.querySelector('header').offsetHeight)<4")
    print(lang, "ERP demo returns to the selected count cards")


def touch_art(page, lang):
    # The after/before screen and the hub both accept horizontal scrubbing.
    # Vertical movement starting on either one must stay in chapter navigation.
    page.emulate_media(reduced_motion="no-preference")
    client = page.context.new_cdp_session(page)

    def swipe(x, y, dx, dy):
        def touch(kind, i):
            points = [] if kind == "touchEnd" else [
                {"id": 1, "x": x + i * dx / 8, "y": y + i * dy / 8}
            ]
            client.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": points})
        touch("touchStart", 0)
        for i in range(1, 9):
            touch("touchMove", i)
            page.wait_for_timeout(21)
        touch("touchEnd", 8)

    def settled_at(selector, bottom=False):
        page.wait_for_function("""([q, bottom])=>{
          const r=document.querySelector(q).getBoundingClientRect();
          const mast=document.querySelector('header').offsetHeight;
          return Math.abs(bottom ? r.bottom-innerHeight : r.top-mast)<4
            && document.querySelector('[data-chapters-guided]')?.dataset.chapterPhase==='rest'
        }""", arg=[selector, bottom])

    visit(page, f"/?lang={lang}#study")
    settled_at("#study")
    control = page.locator('#study input[type="range"]')
    box = control.bounding_box()
    x, y = box["x"] + box["width"] * .75, box["y"] + box["height"] * .42
    swipe(x, y, -box["width"] * .48, 4)
    settled_at("#study")
    assert 23 <= int(control.input_value()) <= 31, control.input_value()
    before = control.input_value()
    swipe(x - 100, y, -4, 247)
    settled_at("#experience", True)
    assert control.input_value() == before
    swipe(141, 510, 6, -240)
    settled_at("#study")
    assert control.input_value() == before
    swipe(x, y, -8, -145)
    settled_at("#contact")
    assert control.input_value() == before
    client.detach()
    print("Vertical swipes on the light table preserve a horizontal edit in both directions")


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
            inline_story(page)
            hold_frame(page)
        projects(page, lang)
        navigation(page, lang)
        study(page, lang)
        voyage(page, lang)
        delivery_reply(page, lang)
        build_week(page, lang)
        count_cards(page, lang)
        if mobile:
            touch_art(page, lang)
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
