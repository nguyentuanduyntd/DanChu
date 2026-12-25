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
  ...p.PINYIN.flatMap(l => [...l.items.map(i => i.py), ...l.drills.flat()]).filter(py => py.length < 2).map(py => [p.audio({ py }), '']),
])))"""
# Từ bộ ghi âm không có thì ghép từ các bản ghi của cùng bộ, theo cách đọc khi nói: 你好 là ní hǎo, 一点 là yì diǎn.
# Chữ Hán là lấy cả từ, chữ Latin là lấy âm rời. "手套<" chỉ lấy âm đầu, vì thanh 3 đứng trước âm khác thì không lên lại; "晚上>" chỉ lấy âm cuối.
JOIN = {k: v.split() for k, v in {
    "你好": "ni2 hao3", "出租车": "出租 火车>", "不客气": "bu2 客气", "第一": "第 一", "一点": "yi4 点",
    "草莓": "草地< mei2", "菠萝": "bo1 luo2", "胡萝卜": "hu2 萝卜", "面条": "面 条", "羊肉": "羊 肉", "牛肉": "牛 肉",
    "早上": "早晨< 晚上>", "手机": "手套< 飞机>", "钱包": "钱 书包>", "中国": "中午< 外国>", "越南": "yue4 nan2", "北京": "北方< jing1",
    "超市": "超过< 城市>", "开车": "开始< 火车>", "火车站": "火车 站", "下雨": "下班< 雨", "下雪": "下班< 雪", "刮风": "刮 风", "彩虹": "彩色< hong2",
    "说话": "说 电话>", "打电话": "打针< 电话", "刷牙": "刷子< 牙", "上网": "上班< 网", "唱歌": "唱 歌", "爬山": "爬 山", "钓鱼": "钓 鱼", "玩": "wan2",
    "了": "为了>", "着": "接着>", "得": "的",  # bản ghi rời của ba chữ này đọc là liǎo, zháo, děi
}.items()}
# Chữ có nhiều cách đọc: không chắc bản ghi đọc âm nào nên lấy âm rời.
MANY = "长还都好要和重只血少教难号喂哪那谁"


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


def load(part):
    name = part.rstrip("<>")
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", RAW / "64k" / f"{name}.mp3", "-ac", "1", "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.float32)
    x = x - x.mean()
    # Cắt khoảng lặng: khung 10 ms nào nhỏ hơn đỉnh 35 dB thì coi là lặng, chừa 40 ms hai đầu.
    step = RATE // 100
    power = np.sqrt((x[: len(x) // step * step].reshape(-1, step) ** 2).mean(1))
    loud = np.flatnonzero(power > power.max() * 10 ** (-35 / 20))
    first, last = loud[0], loud[-1]
    if part != name:  # chỗ nhỏ tiếng nhất ở quãng giữa là ranh giới hai âm tiết
        a, b = first + (last - first) * 3 // 10, first + (last - first) * 7 // 10
        cut = a + int(power[a:b].argmin())
        first, last = (first, cut - 1) if part[-1] == "<" else (cut + 4, last)
    return x[max(0, (first - 4) * step) : (last + 5) * step]


def names(out, zi):
    parts = JOIN.get(zi) or [zi if zi and zi not in MANY else Path(out).stem]
    return [f"syllabs/cmn-{p}" if p.isascii() else f"hsk/cmn-{p}" for p in parts]


def pace(x, part, last):
    """Âm đọc rời dài gấp rưỡi âm trong từ: bớt khoảng lặng và đọc nhanh lại cho liền."""
    x = x[RATE * 3 // 100 : -RATE * 4 // 100]
    count = 1 if part[-1] in "<>" or part.startswith("syllabs") else len(part) - len("hsk/cmn-")
    speed = min(1.6, len(x) / RATE / (0.4 * count + 0.12 * last))
    if speed <= 1.05:
        return x
    out = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-af", f"atempo={speed}", "-f", "f32le", "-"], input=x.tobytes(), capture_output=True, check=True).stdout
    return np.frombuffer(out, np.float32)


def level(x):
    """Độ to của phần có tiếng, để các mảnh ghép to bằng nhau."""
    voiced = x[np.abs(x) > np.abs(x).max() * 0.05]
    return np.sqrt((voiced**2).mean())


def make(item):
    out, zi = item
    parts = names(out, zi)
    clips = [load(p) for p in parts]
    if len(parts) > 1:
        clips = [pace(x, p, i == len(parts) - 1) for i, (x, p) in enumerate(zip(clips, parts))]
        clips = [x / level(x) for x in clips]
    x = np.concatenate(clips)
    x = x * min(0.16 / level(x), 0.95 / np.abs(x).max())
    fade = np.linspace(0, 1, RATE // 200, dtype=np.float32)
    x[: len(fade)] *= fade
    x[-len(fade) :] *= fade[::-1]
    path = ROOT / out
    path.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-", "-map_metadata", "-1", "-b:a", "64k", path], input=x.astype(np.float32).tobytes(), check=True)
    return out, len(x) / RATE


sys.stdout.reconfigure(encoding="utf-8")
items = dict(json.loads(subprocess.run(["node", "-e", LIST], cwd=ROOT, capture_output=True, encoding="utf-8", check=True).stdout))
if "--lai" not in sys.argv:  # chỉ làm tệp còn thiếu; muốn làm lại tệp nào thì xóa tệp đó, làm lại hết thì thêm --lai
    items = {out: zi for out, zi in items.items() if not (ROOT / out).exists()}
fetch({n.rstrip("<>") for item in items.items() for n in names(*item)})
with ThreadPoolExecutor(12) as pool:
    done = sorted(pool.map(make, items.items()), key=lambda d: d[1])
print(len(done), "tệp, ngắn nhất", done[:3], "dài nhất", done[-3:])
