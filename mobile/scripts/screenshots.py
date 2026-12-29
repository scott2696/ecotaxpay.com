"""Store screenshots: the real app with a sample account on a local test server (never a real host's data).
   python scripts/screenshots.py EMAIL PASSWORD   (preview.mjs must be running)"""
import sys
from playwright.sync_api import sync_playwright
SIZES = {"iphone-6.9": (440, 956, 3), "ipad-13": (1032, 1376, 2), "android": (412, 732, 2.625)}  # 1320x2868, 2064x2752, about 1080x1920
SHOTS = [("1-home", "/"), ("2-payments", "/payments"), ("3-new-link", "/new"), ("4-properties", "/properties"), ("5-upcoming", "/stays"), ("6-methods", "/methods")]
A = "http://localhost:3978"
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome")
    for name, (w, h, k) in SIZES.items():
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=k, is_mobile=True, has_touch=True, locale="en-GB"); pg = c.new_page()
        t = pg.request.post(A + "/api/mobile/v1/session", data={"email": sys.argv[1], "password": sys.argv[2]}).json()["token"]
        pg.add_init_script(f"sessionStorage.setItem('etp_session','{t}');localStorage.setItem('etp:lang','en')")
        for shot, url in SHOTS:
            pg.goto(A + url); pg.wait_for_timeout(1900)
            pg.screenshot(path=f"store/screenshots/{name}-{shot}.png")
        c.close()
    b.close()
