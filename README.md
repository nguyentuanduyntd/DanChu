# Dán Chữ

Web học tiếng Trung cơ bản cho người Việt: con đường 133 bài từ vựng (665 từ, 29 chủ đề, đủ các từ HSK 1 và 2: nhìn hình, nghe, nối cặp, gõ pinyin), 21 bài pinyin (đủ thanh mẫu, vần, cách viết với y w, thanh nhẹ, biến điệu), 50 mẫu câu (xem mẫu, xếp từ thành câu, nghe hiểu, điền từ), 25 hội thoại theo tình huống (nghe cả cuộc nói chuyện rồi tự chọn câu đáp) và 15 truyện chiếu như phim hoạt hình có phụ đề, xem xong làm trắc nghiệm. Từ đã học tự hẹn ngày ôn lại (1, 3, 7, 14, 30, 60 ngày; quên thì về 1 ngày). Xong bài trước mới mở bài sau, sai 5 câu thì học lại bài, có chuỗi ngày học. HTML/CSS/JS thuần, không cần build, tiến độ lưu trên trình duyệt.

```
python -m http.server 4300     # rồi mở http://localhost:4300
npm test
```

- Đưa bản mới lên https://nguyentuanduyntd.github.io/DanChu/ : `git push origin main main:gh-pages`.
- Thêm từ: sửa `words.js`, rồi chạy `tools/pictures.mjs`, `tools/font.py`, `tools/audio.py` (cách chạy ghi ở đầu mỗi tệp).
- Từ mới nên nối vào cuối chủ đề, số từ chia hết cho 5, để bài người học đã xong không bị xáo.
- Thêm bài pinyin: sửa `pinyin.js`, rồi chạy `tools/audio.py`.
- Thêm truyện: viết câu và dàn cảnh trong `stories.js` (cách viết ghi ở đầu phần dữ liệu), rồi chạy `tools/pictures.mjs`, `tools/font.py`, `tools/stories.py`. Bối cảnh vẽ trong `film.js`.
- Thêm câu, mẫu câu, hội thoại: viết trong `sentences.js` (cách viết ghi ở đầu phần dữ liệu), rồi chạy `tools/font.py`, `tools/stories.py`; dùng hình mới thì chạy `tools/pictures.mjs`.

## Nguồn

- Giọng đọc: [Audio-CMN](https://github.com/hugolpz/audio-cmn) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng, chỉnh âm lượng; khoảng 35 từ bộ này không có thì ghép từ các bản ghi khác trong bộ (danh sách `JOIN` trong `tools/audio.py`). Các tệp trong `audio/tu` và `audio/am` giữ giấy phép CC BY-SA 4.0.
- Giọng kể truyện và đọc câu (`audio/truyen`, `audio/cau`): giọng máy, tạo bằng [Kokoro](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0).
- Hình: [Noto Emoji](https://github.com/googlefonts/noto-emoji) của Google (Apache 2.0), lấy từ gói `@iconify-json/noto`; vài thứ không có emoji thì tự vẽ trong `tools/pictures.mjs`.
- Phông: Nunito và LXGW WenKai (SIL OFL, giấy phép trong `fonts/`), WenKai cắt chỉ còn các chữ dùng trong web.
