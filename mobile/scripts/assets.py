"""Draws the app's icons, splash logo and payment logos from the website's own artwork.
   Run once, from mobile/:  python scripts/assets.py   (needs pillow and playwright with Chrome)"""
import base64, io, os
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

BG = (5, 7, 15)
src = Image.open("../public/logo.png").convert("RGBA")
src = src.crop(src.getchannel("A").getbbox())

def leaf(height):
    """The leaf enlarged: smooth metal inside, and an edge redrawn sharp at the new size."""
    size = (round(src.width * height / src.height), height)
    r, g, b, a = src.split()
    # Spread the colours past the edge first, so enlarging doesn't pull dark pixels in.
    solid = Image.new("RGB", src.size, (150, 152, 158)); solid.paste(Image.merge("RGB", (r, g, b)), mask=a)
    rgb = solid.resize(size, Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=height / 160, percent=130, threshold=0))
    soft = a.resize(size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(height / 420))
    k = max(1.0, height / src.height) * 1.6
    edge = soft.point(lambda v: max(0, min(255, round((v - 128) * k + 128))))
    out = rgb.convert("RGBA"); out.putalpha(edge)
    return out

def centred(canvas, height, bg=None, white=False):
    im = Image.new("RGBA", (canvas, canvas), (*(bg or BG), 255 if bg else 0))
    mark = leaf(height)
    if white: w = Image.new("RGBA", mark.size, (255, 255, 255, 0)); w.putalpha(mark.getchannel("A")); mark = w
    im.alpha_composite(mark, ((canvas - mark.width) // 2, (canvas - mark.height) // 2))
    return im

def glow(size):
    """A faint light behind the leaf, so black corners don't look empty."""
    g = Image.radial_gradient("L").resize((size, size)).point(lambda v: max(0, 34 - v // 5))
    base = Image.new("RGB", (size, size), BG); base.paste((120, 130, 160), mask=g)
    return base.convert("RGBA")

os.makedirs("assets/brands", exist_ok=True)
icon = glow(1024); icon.alpha_composite(centred(1024, 640)); icon.convert("RGB").save("assets/icon.png")  # App Store: no transparency
centred(1024, 520).save("assets/icon-foreground.png")               # Android keeps the middle two thirds
centred(1024, 520, white=True).save("assets/icon-mono.png")
centred(96, 80, white=True).save("assets/icon-notification.png")    # Android status bar: white only
centred(512, 480).save("assets/logo.png")
os.makedirs("store", exist_ok=True); icon.convert("RGB").resize((512, 512), Image.LANCZOS).save("store/play-icon-512.png")

with sync_playwright() as p:
    page = p.chromium.launch(channel="chrome").new_page(device_scale_factor=3)
    for name in ["revolut", "paypal", "wise", "bizum", "mbway", "satispay", "twint", "wero"]:
        svg = base64.b64encode(open(f"../public/brands/{name}.svg", "rb").read()).decode()
        wide = name in ("bizum", "mbway", "satispay", "twint", "wero")
        w = 54 if wide else 28
        page.set_viewport_size({"width": w, "height": 24})
        page.set_content(f'<body style="margin:0"><img src="data:image/svg+xml;base64,{svg}" style="width:{w}px;height:24px;object-fit:contain">')
        page.wait_for_function("document.images[0].complete && document.images[0].naturalWidth > 0")
        page.screenshot(path=f"assets/brands/{name}.png", omit_background=True)
