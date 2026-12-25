"""Tạo giọng đọc cho mọi câu trong stories.js và sentences.js (một giọng nam, một giọng nữ), và times.js ghi giây bắt đầu của từng từ trong truyện.

pip install kokoro-onnx soundfile
Tải kokoro-v1.0.onnx và voices-v1.0.bin từ
https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0

python tools/stories.py <thư mục chứa 2 file trên>
File đã có thì bỏ qua; muốn tạo lại thì xóa file đó trước.
"""
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np
import onnxruntime as ort
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parent.parent
# Pinyin -> bộ ký hiệu Kokoro học cho tiếng Trung. Số 0 là chỗ đặt dấu thanh.
INITIAL = {"zh": "ꭧ", "ch": "ꭧʰ", "sh": "ʂ", "b": "p", "p": "pʰ", "m": "m", "f": "f", "d": "t", "t": "tʰ", "n": "n", "l": "l",
           "g": "k", "k": "kʰ", "h": "x", "j": "ʨ", "q": "ʨʰ", "x": "ɕ", "r": "ɻ", "z": "ʦ", "c": "ʦʰ", "s": "s", "": ""}
FINAL = {"a": "a0", "ai": "ai0", "an": "a0n", "ang": "a0ŋ", "ao": "au0", "e": "ɤ0", "ei": "ei0", "en": "ə0n", "eng": "ə0ŋ", "er": "ɚ0",
         "i": "i0", "ia": "ja0", "ian": "jɛ0n", "iang": "ja0ŋ", "iao": "jau0", "ie": "je0", "in": "i0n", "ing": "i0ŋ", "iong": "jʊ0ŋ", "iou": "jou0",
         "o": "wo0", "ong": "ʊ0ŋ", "ou": "ou0", "u": "u0", "ua": "wa0", "uai": "wai0", "uan": "wa0n", "uang": "wa0ŋ", "uei": "wei0", "uen": "wə0n", "uo": "wo0",
         "v": "y0", "ve": "ɥe0", "van": "ɥɛ0n", "vn": "y0n"}
MARKS = {"\u0304": 1, "\u0301": 2, "\u030c": 3, "\u0300": 4}
ARROW = {1: "→", 2: "↗", 3: "↓", 4: "↘", 5: ""}
# Giọng nam và giọng nữ khớp thanh điệu với bản ghi người thật nhất trong 8 giọng tiếng Trung của Kokoro.
# Số đi kèm là tốc độ: giọng nam vốn nói nhanh nên hãm lại cho người mới.
SPEAKER = {"a": ("zm_yunxi", 0.7), "c": ("zf_xiaobei", 0.85)}
PAUSE = str.maketrans({"，": ",", "。": ".", "！": "!", "？": "?", "：": ","})


def split(py):
    parts = unicodedata.normalize("NFD", py)
    tone = next((MARKS[c] for c in parts if c in MARKS), 5)
    return "".join(c for c in parts if c not in MARKS).replace("u\u0308", "v"), tone


def syllable(base, tone):
    """Tách âm đầu và vần, trả các cách viết gọn (yi, wu, yu, iu, ui, un, ju) về vần đầy đủ."""
    if base[0] == "y":
        rest = base[1:]
        head, tail = "", ("v" + rest[1:] if rest[0] == "u" else rest if rest[0] == "i" else "i" + rest)
        tail = {"iou": "iou", "io": "iou"}.get(tail, tail)
    elif base[0] == "w":
        rest = base[1:]
        head, tail = "", {"u": "u", "ei": "uei", "en": "uen", "eng": "uen"}.get(rest, "u" + rest)
    else:
        head = re.match("zh|ch|sh|[bpmfdtnlgkhjqxrzcs]?", base)[0]
        tail = base[len(head):]
        if head in ("j", "q", "x") and tail[0] == "u":
            tail = "v" + tail[1:]
        tail = {"iu": "iou", "ui": "uei", "un": "uen"}.get(tail, tail)
    final = "ɨ0" if tail == "i" and head in ("zh", "ch", "sh", "r", "z", "c", "s") else FINAL[tail]
    return INITIAL[head] + final.replace("0", ARROW[tone])


def phonemes(words):
    """words: [(chữ, dấu câu theo sau, [âm tiết])]. Đổi thanh như khi nói:
    一 và 不 theo âm sau nó, hai thanh 3 liền nhau thì âm trước thành thanh 2 (không qua dấu câu)."""
    flat = [[*split(py), char, i] for i, (zi, _, pys) in enumerate(words) for char, py in zip(zi, pys)]
    for here, then in zip(flat, flat[1:]):
        if here[3] != then[3] and words[here[3]][1]:
            continue
        if here[2] == "不" and then[1] == 4:
            here[1] = 2
        elif here[2] == "一":
            here[1] = 2 if then[1] == 4 else 4
        elif here[1] == then[1] == 3:
            here[1] = 2
    return "".join(
        "".join(syllable(base, tone) for base, tone, _, j in flat if j == i) + (after[0].translate(PAUSE) if after else "") + " "
        for i, (_, after, _) in enumerate(words)).strip()


def tidy(audio):
    """Cắt khoảng lặng hai đầu và đưa về cùng độ lớn. Trả thêm số mẫu mà âm thanh bị dời đi."""
    loud = np.flatnonzero(np.abs(audio) > 0.01 * np.abs(audio).max())
    start = max(0, loud[0] - 960)
    audio = audio[start: loud[-1] + 2400].copy()
    audio *= min(0.12 / np.sqrt(np.mean(audio**2)), 0.95 / np.abs(audio).max())
    audio[-480:] *= np.linspace(1, 0, 480)
    return np.concatenate([np.zeros(1200, audio.dtype), audio]), 1200 - start


def load(folder):
    options = ort.SessionOptions()
    options.intra_op_num_threads = 4
    # Tệp mô hình là protobuf: nối thêm một mẩu graph.output là lộ ra độ dài từng âm mà mô hình tự tính.
    name = b"/encoder/Clip_output_0"
    info = b"\x0a" + bytes([len(name)]) + name
    output = b"\x62" + bytes([len(info)]) + info
    model = Path(folder, "kokoro-v1.0.onnx").read_bytes() + b"\x3a" + bytes([len(output)]) + output
    session = ort.InferenceSession(model, options, providers=["CPUExecutionProvider"])
    session._model_path = f"{folder}/kokoro-v1.0.onnx"  # Kokoro kiểm tra tệp này có thật
    kokoro = Kokoro.from_session(session, f"{folder}/voices-v1.0.bin")
    kokoro.has_timings = True
    return kokoro


def say(kokoro, line):
    """Ghi tệp tiếng của một câu, trả giây bắt đầu của từng từ."""
    voice, speed = SPEAKER[line["voice"]]
    text = phonemes([(w["zi"], w["after"], w["py"]) for w in line["words"]])
    unknown = set(text) - set(kokoro.tokenizer.vocab)
    assert not unknown, (text, unknown)
    tokens = kokoro.tokenizer.tokenize(text)
    audio, frames = kokoro._infer(tokens, kokoro._style_for(kokoro.get_voice_style(voice), len(tokens)), speed)
    edges = np.cumsum(frames) * len(audio) / frames.sum()  # edges[i]: âm thứ i bắt đầu, vì đầu dãy có một âm đệm
    audio, moved = tidy(audio)
    firsts = np.cumsum([0] + [len(w) + 1 for w in text.split(" ")[:-1]])
    out = ROOT / line["audio"]
    out.parent.mkdir(parents=True, exist_ok=True)
    sf.write(out, audio, 24000, format="MP3", subtype="MPEG_LAYER_III", bitrate_mode="VARIABLE", compression_level=0.6)
    return [round(float(max(0, edges[i] + moved) / 24000), 2) for i in firsts]


# Tự kiểm: vần viết gọn và các luật đổi thanh.
assert syllable("liu", 4) == "ljou↘" and syllable("xue", 2) == "ɕɥe↗" and syllable("wen", 2) == "wə↗n" and syllable("zhi", 1) == "ꭧɨ→"
assert phonemes([("不", "", ["bù"]), ("是", "，", ["shì"]), ("一", "", ["yī"]), ("只", "", ["zhī"])]) == "pu↗ ʂɨ↘, i↘ ꭧɨ→"
assert phonemes([("我", "", ["wǒ"]), ("有", "。", ["yǒu"]), ("小", "", ["xiǎo"])]) == "wo↗ jou↓. ɕjau↓"

if __name__ == "__main__":
    code = """Promise.all([import('./stories.js'), import('./sentences.js')]).then(([s, c]) => console.log(JSON.stringify([
      s.STORIES.flatMap(x => x.lines), c.LESSONS.flatMap(x => x.lines.flatMap(l => [l, ...l.wrong ?? []]))])))"""
    lines, sentences = json.loads(subprocess.run(["node", "-e", code], cwd=ROOT, capture_output=True, check=True, encoding="utf-8").stdout)
    kokoro = load(sys.argv[1])
    listing = ROOT / "times.js"
    times = json.loads(listing.read_text(encoding="utf-8").split("=", 1)[1].rstrip(";\n")) if listing.exists() else {}
    made = 0
    for line in lines:
        out = ROOT / line["audio"]
        if out.exists() and out.stem in times:
            continue
        times[out.stem] = say(kokoro, line)
        made += 1
    for line in sentences:
        if not (ROOT / line["audio"]).exists():
            say(kokoro, line)
            made += 1
    rows = ",\n".join(f'"{Path(line["audio"]).stem}":{json.dumps(times[Path(line["audio"]).stem])}' for line in lines)
    listing.write_text(f"// tools/stories.py tạo ra: giây bắt đầu của từng từ trong mỗi câu\nexport const TIMES ={{\n{rows}\n}};\n", encoding="utf-8", newline="\n")
    print(len(lines), "câu truyện,", len(sentences), "câu luyện, tạo mới", made)
