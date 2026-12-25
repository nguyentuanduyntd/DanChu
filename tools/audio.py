"""Lấy giọng đọc người thật cho mọi từ và âm pinyin, cắt khoảng lặng, chỉnh âm lượng đều nhau.

Nguồn: Audio-CMN (github.com/hugolpz/audio-cmn), giọng Yue Tan và Chen Wang, CC BY-SA 4.0.
python tools/audio.py <thư mục chứa bản gốc>      (chưa có thì tự lấy về; cần git, ffmpeg và numpy)
"""
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW = Path(sys.argv[1])
REPO = "https://github.com/hugolpz/audio-cmn"
RATE = 44100
LIST = """Promise.all([import('./words.js'), import('./pinyin.js')]).then(([w, p]) => console.log(JSON.stringify([
  ...w.WORDS.map(x => [p.audio(x), x.zi]),
  ...p.PINYIN.flatMap(l => [...l.items.map(i => i.py), ...l.drills.flat()]).map(py => [p.audio({ py: [py] }), '']),
])))"""
# Hai từ bộ ghi âm không có, ghép từ hai bản ghi của cùng một người đọc. 你好 đọc là ní hǎo.
JOIN = {"你好": ["syllabs/cmn-ni2", "syllabs/cmn-hao3"], "出租车": ["hsk/cmn-出租", "hsk/cmn-车"]}


def git(*args, **kw):
    return subprocess.run(["git", *args], check=True, stdout=subprocess.PIPE, **kw).stdout


def fetch(names):
    """Chỉ lấy đúng các tệp cần, gộp trong một lần hỏi, không tải cả kho."""
    if not RAW.exists():
        git("clone", "-q", "--depth=1", "--filter=blob:none", "--no-checkout", REPO, RAW)
    # Danh sách gửi dạng byte: gửi dạng chữ thì Windows đổi \n thành \r\n và git không hiểu.
    paths = [f"64k/{n}.mp3" for n in names]
    ids = git("-C", RAW, "rev-parse", *(f"HEAD:{p}" for p in paths))
    git("-C", RAW, "-c", "fetch.negotiationAlgorithm=noop", "fetch", "-q", "origin", "--no-tags", "--no-write-fetch-head", "--filter=blob:none", "--stdin", input=ids)
    git("-C", RAW, "checkout", "HEAD", "--pathspec-from-file=-", input="\n".join(paths).encode())


def load(name):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", RAW / "64k" / f"{name}.mp3", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32)
    x = x - x.mean()
    # Cắt khoảng lặng: khung 10 ms nào nhỏ hơn đỉnh 35 dB thì coi là lặng, chừa 40 ms hai đầu.
    step = RATE // 100
    level = np.sqrt((x[: len(x) // step * step].reshape(-1, step) ** 2).mean(1))
    loud = np.flatnonzero(level > level.max() * 10 ** (-35 / 20))
    return x[max(0, (loud[0] - 4) * step) : (loud[-1] + 5) * step]


def names(out, zi):
    return JOIN.get(zi) or [f"hsk/cmn-{zi}" if zi else f"syllabs/cmn-{Path(out).stem}"]


def make(item):
    out, zi = item
    x = np.concatenate([load(n) for n in names(out, zi)])
    voiced = x[np.abs(x) > np.abs(x).max() * 0.05]
    x = x * min(0.16 / np.sqrt((voiced**2).mean()), 0.95 / np.abs(x).max())
    fade = np.linspace(0, 1, RATE // 200, dtype=np.float32)
    x[: len(fade)] *= fade
    x[-len(fade) :] *= fade[::-1]
    path = ROOT / out
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-b:a", "64k", path], input=x.astype(np.float32).tobytes(), check=True)
    return out, len(x) / RATE


sys.stdout.reconfigure(encoding="utf-8")
items = dict(json.loads(subprocess.run(["node", "-e", LIST], cwd=ROOT, capture_output=True, encoding="utf-8", check=True).stdout))
fetch({n for item in items.items() for n in names(*item)})
with ThreadPoolExecutor(6) as pool:
    done = sorted(pool.map(make, items.items()), key=lambda d: d[1])
print(len(done), "tệp, ngắn nhất", done[:3], "dài nhất", done[-3:])
