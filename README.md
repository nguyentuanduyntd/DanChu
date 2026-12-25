# Dán Chữ

Web học tiếng Trung cơ bản cho người Việt: 210 từ theo 15 chủ đề (nhìn hình, nghe, gõ pinyin) và 7 bài pinyin. HTML/CSS/JS thuần, không cần build, tiến độ lưu trên trình duyệt.

```
python -m http.server 4300     # rồi mở http://localhost:4300
npm test
```

- Đưa bản mới lên https://nguyentuanduyntd.github.io/DanChu/ : `git push origin main main:gh-pages`.
- Bản trên Cloudflare, https://dan-chu.typhudatviet-server.workers.dev : `npx wrangler deploy`.
- Thêm từ: sửa `words.js`, rồi chạy `tools/stickers.py`, `tools/font.py`, `tools/audio.py` (cách chạy ghi ở đầu mỗi tệp).
- Thêm bài pinyin: sửa `pinyin.js`, rồi chạy `tools/audio.py`.

## Nguồn

- Giọng đọc: [Audio-CMN](https://github.com/hugolpz/audio-cmn) (CC BY-SA 4.0, 2015), Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez. Đã cắt khoảng lặng, chỉnh âm lượng; 你好 và 出租车 ghép từ hai bản ghi. Các tệp trong `audio/` giữ giấy phép CC BY-SA 4.0.
- Sticker: Microsoft Fluent Emoji (MIT), thêm viền trắng.
- Phông: Baloo 2 và LXGW WenKai (SIL OFL, giấy phép trong `fonts/`), WenKai cắt chỉ còn các chữ dùng trong web.
