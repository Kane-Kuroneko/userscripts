from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import math

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT / "raw"
ZH = ROOT / "release" / "showcase" / "zh-CN"
EN = ROOT / "release" / "showcase" / "en"
ZH.mkdir(parents=True, exist_ok=True)
EN.mkdir(parents=True, exist_ok=True)

FONT_CN = "C:/Windows/Fonts/msyh.ttc"
FONT_EN = "C:/Windows/Fonts/arial.ttf"
FONT_BOLD = "C:/Windows/Fonts/arialbd.ttf"


def font(path: str, size: int):
    try:
        return ImageFont.truetype(path, size)
    except OSError:
        return ImageFont.load_default()


def blur(im: Image.Image, box: tuple[int, int, int, int], radius: int = 20):
    x1, y1, x2, y2 = box
    x1, y1 = max(0, x1), max(0, y1)
    x2, y2 = min(im.width, x2), min(im.height, y2)
    if x2 <= x1 or y2 <= y1:
        return
    im.paste(im.crop((x1, y1, x2, y2)).filter(ImageFilter.GaussianBlur(radius)), (x1, y1))


def arrow(draw: ImageDraw.ImageDraw, start, end, color=(232, 80, 50), width=12):
    draw.line((start, end), fill=color, width=width)
    angle = math.atan2(end[1] - start[1], end[0] - start[0])
    length = 30
    p1 = (end[0] - length * math.cos(angle - 0.45), end[1] - length * math.sin(angle - 0.45))
    p2 = (end[0] - length * math.cos(angle + 0.45), end[1] - length * math.sin(angle + 0.45))
    draw.polygon((end, p1, p2), fill=color)


def callout(draw, xy, text, chinese=False):
    f = font(FONT_CN if chinese else FONT_BOLD, 35 if chinese else 32)
    box = draw.textbbox((0, 0), text, font=f)
    pad = 16
    width, height = box[2] - box[0] + pad * 2, box[3] - box[1] + pad * 2
    x, y = xy
    draw.rounded_rectangle((x, y, x + width, y + height), radius=14, fill=(255, 249, 232), outline=(232, 80, 50), width=6)
    draw.text((x + pad, y + pad - 3), text, font=f, fill=(72, 40, 28))


def save_jpg(im: Image.Image, path: Path):
    im.save(path, "JPEG", quality=94, optimize=True, progressive=True)


def settings(folder: Path):
    im = Image.open(folder / "settings.png").convert("RGB")
    save_jpg(im, folder / "04-settings.jpg")
    im.thumbnail((1040, 1040), Image.Resampling.LANCZOS)
    preview = Image.new("RGB", (1040, 922), "white")
    preview.paste(im, ((preview.width - im.width) // 2, (preview.height - im.height) // 2))
    save_jpg(preview, folder / "preview-04-settings.jpg")


def gallery(src: str, chinese: bool, out: Path):
    # Keep the gallery HTML pane only. This removes the browser chrome and all
    # account/avatar/link rows from the adjacent X pane at once.
    im = Image.open(RAW / src).convert("RGB").crop((1080, 220, 3840, 2088))
    d = ImageDraw.Draw(im)
    if chinese:
        callout(d, (80, 48), "画廊：图片 / 视频预览", True)
        arrow(d, (520, 110), (1700, 730))
    else:
        callout(d, (80, 48), "Gallery preview")
        arrow(d, (430, 110), (1700, 730))
    save_jpg(im, out / "02-gallery.jpg")


settings(ZH)
settings(EN)
if RAW.exists():
    gallery("image (2).png", True, ZH)
    gallery("image (7).png", False, EN)

for folder in (ZH, EN):
    for file in sorted(folder.glob("*.jpg")):
        print(file, Image.open(file).size)
