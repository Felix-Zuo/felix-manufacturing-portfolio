"""Typeset the share card and the small browser marks from the actual cover assets."""
import base64
import os
from pathlib import Path
import re
from struct import pack

from playwright.sync_api import sync_playwright

src = Path("src/components/folio")
app = Path("src/app")
art = Path("public/portfolio/folio")
mono = (src / "Monogram.tsx").read_text(encoding="utf-8")
paths = "".join(re.findall(r'<path d="[^"]+"/>', mono))
assert paths.count("<path") == 2


def url(path, mime="image/webp"):
    raw = base64.b64encode(path.read_bytes()).decode("ascii")
    return "url(data:" + mime + ";base64," + raw + ")"


def share(p):
    p.set_viewport_size(dict(width=1200, height=630))
    p.set_content(f"""<style>
        @font-face{{font-family:Archivo;font-weight:100 900;src:{url(art / 'fonts/Archivo.woff2', 'font/woff2')}}}
        body{{margin:0;color:#17191a;font:500 32px/1.08 Archivo;letter-spacing:-.044em;
        background:{url(art / 'entry-75/field.webp')} center/cover}}
        figure{{margin:0;position:absolute;inset:0;
        background:{url(art / 'entry-75/part.webp')} 89px center / 1160px auto no-repeat;}}
        svg{{position:absolute;top:57px;left:61px;}}
        main{{position:absolute;left:63px;top:205px;}}
        h1{{margin:0 0 25px -.05em;letter-spacing:-.069em;
        font:755 166px/.95 Archivo;font-variation-settings:"wdth" 89}}
        h1{{letter-spacing:-.069em}}
        </style><figure></figure><svg viewBox="0 0 75 38" width="76" height="39" fill="currentColor">{paths}</svg>
        <main><h1>Felix Z</h1>Manufacturing operations.<br>Independent developer.</main>""")
    p.evaluate("document.fonts.ready.then(()=>true)")
    assert p.evaluate("document.fonts.check('755 166px Archivo')")
    p.screenshot(type="jpeg", quality=94, path=art / "press/felix-z.jpg")


def icon(p, size, radius):
    p.set_viewport_size(dict(width=size, height=size))
    p.set_content(f"""<style>body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg"
      width="{size}" height="{size}" viewBox="0 0 100 100">
      <rect width="100" height="100" rx="{radius}" fill="#17191a"/>
      <g transform="translate(8 29)scale(1.12)" fill="#f7f6f1">{paths}</g></svg>""")
    return p.screenshot(type="png", omit_background=True)


def marks(p):
    # PNG-based multi-resolution ICO. Each size gets a separate vector raster.
    sizes = (16, 24, 32, 48, 64, 128, 256)
    header = pack("<HHH", 0, 1, len(sizes))
    offset = len(header) + len(sizes) * 16
    entries = b""
    pixels = b""
    for width in sizes:
        png = icon(p, width, 19)
        n = width % 256
        entries += pack("<BBBBHHII", n, n, 0, 0, 1, 32, len(png), offset + len(pixels))
        pixels += png
    (app / "favicon.ico").write_bytes(header + entries + pixels)
    (app / "apple-icon.png").write_bytes(icon(p, 180, 0))


if __name__ == "__main__":
    with sync_playwright() as pw, pw.chromium.launch(
        headless=True, channel=os.getenv("BROWSER_CHANNEL") or None,
        args=["--disable-gpu", "--mute-audio", "--disable-background-networking"]
    ) as browser:
        page = browser.new_page()
        share(page)
        marks(page)
