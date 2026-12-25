# Dán Chữ

Web học tiếng Trung cơ bản cho người Việt: con đường 42 bài từ vựng (210 từ, 15 chủ đề: nhìn hình, nghe, nối cặp, gõ pinyin), 7 bài pinyin và 15 truyện chiếu như phim hoạt hình có phụ đề, xem xong làm trắc nghiệm. Xong bài trước mới mở bài sau, sai 5 câu thì học lại bài, có chuỗi ngày học. HTML/CSS/JS thuần, không cần build, tiến độ lưu trên trình duyệt.

```
python -m http.server 4300     # rồi mở http://localhost:4300
npm test
```

- Đưa bản mới lên https://nguyentuanduyntd.github.io/DanChu/ : `git push origin main main:gh-pages`.
- Thêm từ: sửa `words.js`, rồi chạy `tools/pictures.mjs`, `tools/font.py`, `tools/audio.py` (cách chạy ghi ở đầu mỗi tệp).
- Thêm bài pinyin: sửa `pinyin.js`, rồi chạy `tools/audio.py`.
- Thêm truyện: viết câu và dàn cảnh trong `stories.js` (cách viết ghi ở đầu phần dữ liệu), rồi chạy `tools/pictures.mjs`, `tools/font.py`, `tools/stories.py`. Bối cảnh vẽ trong `film.js`.

## Nguồn

- Giọng đọc: [Audio-CMN](https://github.com/hugolpz/audio-cmn) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng, chỉnh âm lượng; 你好 và 出租车 ghép từ hai bản ghi. Các tệp trong `audio/tu` và `audio/am` giữ giấy phép CC BY-SA 4.0.
- Giọng kể truyện (`audio/truyen`): giọng máy, tạo bằng [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0).
- Hình: [Noto Emoji](https://github.com/googlefonts/noto-emoji) của Google (Apache 2.0), lấy từ gói `@iconify-json/noto`.
- Phông: Baloo 2 và LXGW WenKai (SIL OFL, giấy phép trong `fonts/`), WenKai cắt chỉ còn các chữ dùng trong web.
