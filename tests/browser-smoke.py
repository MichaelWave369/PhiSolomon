"""Optional local UI qualification; needs preinstalled Playwright and Chromium."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM","/usr/bin/chromium"),args=["--no-sandbox"])
    for w,h in [(1440,1050),(390,844)]:
        page=browser.new_page(viewport={"width":w,"height":h},reduced_motion="reduce")
        errors=[]; external=[]; blocked=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.on("request",lambda r:external.append(r.url) if r.url.startswith(("http:","https:")) else None)
        page.on("console",lambda m:blocked.append(m.text) if m.type=="error" else None)
        page.goto((Path(__file__).resolve().parents[1]/"index.html").as_uri())
        expect(page.locator("#city .cell")).to_have_count(72)
        expect(page.locator("#metrics tr")).to_have_count(4)
        expect(page.locator("#reference")).to_be_visible()
        expect(page.locator("#historical")).to_be_visible()
        assert page.locator("#seal-image").evaluate("e => e.complete && e.naturalWidth === 450")
        page.get_by_role("button",name="Cell 09 Paimon").focus()
        page.keyboard.press("Enter")
        expect(page.locator("#name")).to_have_text("Paimon")
        expect(page.locator("#reference")).to_be_hidden()
        page.locator("#isolation").select_option("1")
        expect(page.locator("#send")).to_be_disabled()
        expect(page.locator("#status")).to_contain_text("Source isolated")
        page.locator("#atlas").select_option("0")
        page.get_by_role("button",name="Send pulse").click()
        expect(page.locator("#status")).to_contain_text("64 / 72 reached")
        expect(page.locator("#city .cell.active")).to_have_count(64)
        page.locator("#reset").click()
        page.locator("#step").click()
        expect(page.locator("#status")).to_contain_text("Hop 0")
        page.locator("#step").click()
        expect(page.locator("#status")).to_contain_text("Hop 1")

        page.get_by_role("link",name="Inspect the Bael historical trace").click()
        expect(page.locator("#geometry-summary")).to_contain_text("39 modeled vertices")
        expect(page.locator("#drawing .trace-stroke")).to_have_count(52)
        expect(page.locator("#comparisons tr")).to_have_count(3)
        page.get_by_role("radio",name="Trace only").check()
        expect(page.locator("#drawing image")).to_be_hidden()
        expect(page.locator("#drawing .trace-stroke").first).to_be_visible()
        page.get_by_role("radio",name="Source only").check()
        expect(page.locator("#drawing image")).to_be_visible()
        expect(page.locator("#drawing .trace-stroke").first).to_be_hidden()
        page.get_by_role("radio",name="Overlay").check()
        expect(page.locator("#drawing .trace-stroke").first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")
        assert not errors and not external and not blocked,(errors,external,blocked)
        print(f"PASS {w}x{h}: offline, 72 cells, keyboard, isolation, pulse, step, no horizontal overflow")
        page.close()
    browser.close()

