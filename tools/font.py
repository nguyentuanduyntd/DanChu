"""Cắt phông chữ Khải (LXGW WenKai) chỉ còn các chữ Hán có trong words.js, stories.js và sentences.js. Chạy lại khi thêm từ, truyện hoặc câu.

npm i lxgw-wenkai-webfont           (ở một thư mục tạm)
python tools/font.py <thư mục tạm>/node_modules/lxgw-wenkai-webfont/files
"""
import re
import sys
import tempfile
from pathlib import Path

from fontTools.merge import Merger
from fontTools.subset import Options, Subsetter
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
need = {ord(c) for name in ("words.js", "stories.js", "sentences.js") for c in re.findall(r"[\u4e00-\u9fff]", (ROOT / name).read_text(encoding="utf-8"))}
parts, left = [], set(need)
with tempfile.TemporaryDirectory() as tmp:
    for path in sorted(Path(sys.argv[1]).glob("lxgwwenkai-regular-subset-*.woff2")):
        font = TTFont(path)
        here = left & set(font.getBestCmap())
        if not here:
            continue
        left -= here
        options = Options(layout_features=[], hinting=False)
        options.drop_tables += ["GSUB", "GPOS", "GDEF", "vhea", "vmtx"]
        cut = Subsetter(options)
        cut.populate(unicodes=here)
        cut.subset(font)
        font.flavor = None
        parts.append(f"{tmp}/{len(parts)}.ttf")
        font.save(parts[-1])
    out = Merger().merge(parts)
out.flavor = "woff2"
out.save(ROOT / "fonts" / "wenkai.woff2")
sys.stdout.reconfigure(encoding="utf-8")
print(len(need), "chữ", "thiếu:", "".join(map(chr, left)))
sys.exit(bool(left))
