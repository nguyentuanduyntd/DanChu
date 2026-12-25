"""Tạo ảnh sticker (viền trắng) cho mọi emoji trong words.js.

npm i @lobehub/fluent-emoji-3d      (ở một thư mục tạm)
python tools/stickers.py <thư mục tạm>/node_modules/@lobehub/fluent-emoji-3d/assets
"""
import re
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
SRC = {p.stem.replace("-fe0f", ""): p for p in Path(sys.argv[1]).glob("*.webp")}
SIZE, BORDER = 288, 13

text = (ROOT / "words.js").read_text(encoding="utf-8")
emojis = re.findall(r"^[^#\n]*\| ([^\s']+)$", text, re.M) + re.findall(r"^# .* ([^\s']+)$", text, re.M)
emojis += [*re.search(r"\[\.\.\.'(.+?)'\]", text)[1], "🐢"]


def make(emoji):
    name = "-".join(f"{ord(c):x}" for c in emoji if c != "\ufe0f")
    if name not in SRC:
        return f"thiếu ảnh: {emoji} {name}"
    art = Image.open(SRC[name]).convert("RGBA")
    art = art.crop(art.getbbox())
    art.thumbnail((SIZE - 2 * BORDER - 4,) * 2, Image.LANCZOS)
    out = Image.new("RGBA", (SIZE, SIZE))
    out.paste(art, ((SIZE - art.width) // 2, (SIZE - art.height) // 2))
    # Nở alpha ra thành viền tròn đều: làm mờ rồi cắt ngưỡng.
    solid = out.getchannel("A").point(lambda a: 255 if a > 60 else 0)
    edge = solid.filter(ImageFilter.MaxFilter(2 * BORDER - 5)).filter(ImageFilter.GaussianBlur(5))
    edge = edge.point(lambda a: max(0, min(255, (a - 100) * 5)))
    sticker = Image.new("RGBA", out.size, "white")
    sticker.putalpha(edge)
    sticker.alpha_composite(out)
    sticker.save(ROOT / "img" / f"{name}.webp", quality=84, method=4)


(ROOT / "img").mkdir(exist_ok=True)
with ThreadPoolExecutor() as pool:
    errors = [e for e in pool.map(make, sorted(set(emojis))) if e]
print(len(set(emojis)), "sticker", *errors, sep="\n")
sys.exit(bool(errors))
