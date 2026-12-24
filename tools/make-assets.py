#!/usr/bin/env python3
"""Generate brand assets for the Office by bittuhere suite:
og-image.png (1200x630 social card), preview.png (dashboard mockup),
favicon.png (512) and favicon.svg (2x2 logo)."""
import os
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
os.makedirs(ASSETS, exist_ok=True)

FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONT_B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def f(size, bold=False):
    return ImageFont.truetype(FONT_B if bold else FONT, size)

# Brand colors (match the apps)
RED, GREEN, BLUE, ORANGE = "#F25022", "#7FBA00", "#00A4EF", "#FFB900"
ACCENT = "#0F6CBD"
INK = "#252423"
DIM = "#6E6E6E"
BG = "#F5F3F1"
CARD = "#FFFFFF"
LINE = "#E4E1DE"

def rounded_rect(d, box, radius, fill=None, outline=None, width=1):
    d.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)

def logo_squares(d, x, y, s, gap=4):
    """2x2 Office-style logo squares."""
    a = s // 2 - gap // 2
    rounded_rect(d, (x, y, x + a, y + a), 6, fill=RED)
    rounded_rect(d, (x + a + gap, y, x + s, y + a), 6, fill=GREEN)
    rounded_rect(d, (x, y + a + gap, x + a, y + s), 6, fill=BLUE)
    rounded_rect(d, (x + a + gap, y + a + gap, x + s, y + s), 6, fill=ORANGE)

# ---------------------------------------------------------------- favicon
svg_favicon = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect x="4" y="4" width="26" height="26" rx="5" fill="{RED}"/>
  <rect x="34" y="4" width="26" height="26" rx="5" fill="{GREEN}"/>
  <rect x="4" y="34" width="26" height="26" rx="5" fill="{BLUE}"/>
  <rect x="34" y="34" width="26" height="26" rx="5" fill="{ORANGE}"/>
</svg>
'''
with open(os.path.join(ASSETS, "favicon.svg"), "w", encoding="utf-8") as fp:
    fp.write(svg_favicon)

im = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
logo_squares(d, 24, 24, 464, gap=12)
im.save(os.path.join(ASSETS, "favicon.png"))

# ---------------------------------------------------------------- og-image
W, H = 1200, 630
og = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(og)

# soft top band
for i in range(H):
    t = i / H
    c = tuple(int(BG[1:3] and 0 or 0) for _ in range(3))
# simpler: subtle vertical gradient from #F5F3F1 to #ECEAE7
top = (245, 243, 241)
bot = (233, 231, 228)
px = og.load()
for y in range(H):
    t = y / (H - 1)
    row = tuple(int(top[i] + (bot[i] - top[i]) * t) for i in range(3))
    for x in range(W):
        px[x, y] = row
d = ImageDraw.Draw(og)

# header: logo + wordmark
logo_squares(d, 60, 52, 84, gap=8)
d.text((166, 74), "Office", font=f(40, True), fill=INK)
d.text((166, 116), "by bittuhere", font=f(18), fill=DIM)

# title
d.text((60, 220), "The office suite that runs in your browser", font=f(46, True), fill=INK)
d.text((60, 290), "Excel · Word · PowerPoint · OneNote — files, formulas and", font=f(24), fill=DIM)
d.text((60, 322), "speech-to-text, all offline. No account, no server.", font=f(24), fill=DIM)

# four app tiles on the right
apps = [("X", "Excel", GREEN), ("W", "Word", BLUE), ("P", "PowerPoint", RED), ("N", "OneNote", "#7719AA")]
x0, y0, tw, th, gap = 800, 220, 150, 170, 24
for i, (letter, name, color) in enumerate(apps):
    r, c = divmod(i, 2)
    x = x0 + c * (tw + gap)
    y = y0 + r * (th + gap)
    rounded_rect(d, (x, y, x + tw, y + th), 18, fill=CARD, outline=LINE, width=2)
    rounded_rect(d, (x + 26, y + 26, x + tw - 26, y + tw - 0 + 44), 16, fill=color)
    tb = d.textbbox((0, 0), letter, font=f(56, True))
    tw_, th_ = tb[2] - tb[0], tb[3] - tb[1]
    d.text((x + (tw - tw_) / 2, y + 36 + (44 - th_) / 2), letter, font=f(56, True), fill="#FFFFFF")
    tb = d.textbbox((0, 0), name, font=f(20, True))
    d.text((x + (tw - (tb[2] - tb[0])) / 2, y + th - 44), name, font=f(20, True), fill=INK)

# bottom strip
rounded_rect(d, (60, 540, 1140, 600), 12, fill="#EFEBE6")
d.text((84, 556), "msoffice-bittuhere.pages.dev", font=f(22, True), fill=ACCENT)
d.text((560, 556), "Zero dependencies · 100% client-side · IndexedDB storage", font=f(20), fill=DIM)

og.save(os.path.join(ASSETS, "og-image.png"))

# ---------------------------------------------------------------- preview.png
W2, H2 = 1600, 1000
pv = Image.new("RGB", (W2, H2), BG)
d = ImageDraw.Draw(pv)

# top bar
d.rectangle((0, 0, W2, 64), fill=CARD)
d.line((0, 64, W2, 64), fill=LINE, width=2)
# windows dots
for i, c in enumerate(["#E4E1DE", "#E4E1DE", "#E4E1DE"]):
    d.ellipse((30 + i * 34, 24, 46 + i * 34, 40), fill=c)
d.text((130, 20), "Office", font=f(28, True), fill=INK)
d.text((252, 26), "by bittuhere", font=f(16), fill=DIM)
# search box
rounded_rect(d, (620, 14, 960, 50), 18, fill=BG, outline=LINE, width=2)
d.text((648, 26), "Search apps and documents", font=f(18), fill=DIM)
d.text((1340, 20), "☾", font=f(24), fill=DIM)

# greeting
d.text((80, 120), "Good day", font=f(38, True), fill=INK)
d.text((80, 168), "Your apps and documents — stored locally in this browser via IndexedDB.", font=f(22), fill=DIM)

# app tiles
apps2 = [
    ("X", "Excel", "Spreadsheets with a real formula engine, charts and .xlsx files", GREEN, (80, 240)),
    ("W", "Word", "Print-layout documents: styles, headers, footnotes, .docx", BLUE, (540, 240)),
    ("P", "PowerPoint", "Slide decks with designer, transitions and .pptx", RED, (1000, 240)),
    ("N", "OneNote", "Freeform notebooks: text, ink, tags, tables, media", "#7719AA", (1460 - 0, 240)),
]
tw2, th2, gap2 = 420, 240, 40
for letter, name, tag, color, (x, y) in apps2:
    rounded_rect(d, (x, y, x + tw2, y + th2), 20, fill=CARD, outline=LINE, width=2)
    d.rounded_rectangle((x + 32, y + 32, x + 92, y + 92), radius=14, fill=color)
    tb = d.textbbox((0, 0), letter, font=f(44, True))
    d.text((x + 32 + (60 - (tb[2] - tb[0])) / 2, y + 32 + (60 - (tb[3] - tb[1])) / 2), letter, font=f(44, True), fill="#FFFFFF")
    d.text((x + 116, y + 44), name, font=f(28, True), fill=INK)
    # wrap tag text
    words = tag.split()
    line, ly = "", y + 108
    for w in words:
        if d.textlength(line + " " + w, font=f(18)) > tw2 - 70:
            d.text((x + 32, ly), line, font=f(18), fill=DIM)
            line, ly = w, ly + 26
        else:
            line = (line + " " + w).strip()
    if line:
        d.text((x + 32, ly), line, font=f(18), fill=DIM)

# recents section
d.text((80, 580), "Recent", font=f(30, True), fill=INK)
d.text((240, 600), "2 documents in this browser", font=f(20), fill=DIM)
docs = [
    ("X", "Q4 Budget.xlsx", "Excel · 2 h ago · 12.4 KB", GREEN, 80),
    ("W", "Meeting Notes.docx", "Word · just now · 4.1 KB", BLUE, 80),
]
for letter, name, meta, color, dx in docs:
    y = 640 + dx
    rounded_rect(d, (80, y, 760, y + 96), 14, fill=CARD, outline=LINE, width=2)
    d.rounded_rectangle((104, y + 22, 142, y + 60), radius=10, fill=color)
    tb = d.textbbox((0, 0), letter, font=f(24, True))
    d.text((104 + (38 - (tb[2] - tb[0])) / 2, y + 22 + (38 - (tb[3] - tb[1])) / 2), letter, font=f(24, True), fill="#FFFFFF")
    d.text((160, y + 20), name, font=f(24, True), fill=INK)
    d.text((160, y + 56), meta, font=f(18), fill=DIM)

# onenote doc card too
rounded_rect(d, (80, 736, 760, 832), 14, fill=CARD, outline=LINE, width=2)
d.rounded_rectangle((104, 758, 142, 796), radius=10, fill="#7719AA")
tb = d.textbbox((0, 0), "N", font=f(24, True))
d.text((104 + (38 - (tb[2] - tb[0])) / 2, 758 + (38 - (tb[3] - tb[1])) / 2), "N", font=f(24, True), fill="#FFFFFF")
d.text((160, 756), "Project Plan.one", font=f(24, True), fill=INK)
d.text((160, 792), "OneNote · yesterday · 8.7 KB", font=f(18), fill=DIM)

# footer
d.line((80, 930, 1520, 930), fill=LINE, width=2)
d.text((80, 950), "Office Web Edition (clone)  ·  Excel · OneNote · Word · PowerPoint", font=f(18), fill=DIM)
d.text((1080, 950), "Dark mode syncs across all apps · storage: IndexedDB", font=f(18), fill=DIM)

pv.save(os.path.join(ASSETS, "preview.png"))

print("OK:", sorted(os.listdir(ASSETS)))
