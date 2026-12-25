# I'm here

Chọn điều bạn đang cảm thấy, nghe một lời nhắn bằng giọng người thật. Miễn phí, không đăng ký, không tính cước gọi, không thu thập dữ liệu. Dành cho người Việt từ 14 tuổi.

Lấy cảm hứng từ Peptoc, đường dây nơi các bạn nhỏ gửi lời động viên.

## Đưa lên GitHub Pages

1. Tạo repository mới trên GitHub, để **Public**.
2. Bấm **Add file > Upload files**, kéo toàn bộ nội dung trong thư mục này vào (`index.html` phải nằm ngoài cùng), rồi **Commit changes**.
3. Vào **Settings > Pages**. Ở **Source** chọn **Deploy from a branch**, chọn nhánh **main** và thư mục **/ (root)**, rồi **Save**.
4. Chờ một hai phút. Địa chỉ có dạng `https://ten-cua-ban.github.io/ten-repo/`.

Trên điện thoại, mở địa chỉ đó rồi chọn **Thêm vào màn hình chính** để dùng như một app.

## Thay bằng giọng thật

Chín file trong `audio/` hiện chỉ là tiếng nhạc tạm.

1. Ghi âm bằng điện thoại, dùng file `.mp3` hoặc `.m4a`. Lời gợi ý có trong `kich-ban-thu-am.md`.
2. Bỏ file vào `audio/`. Đặt tên không dấu, không khoảng trắng.
3. Mở `noi-dung.js`, sửa danh sách file và tên nút nếu muốn.
4. Đổi `banNhap: true` thành `banNhap: false`.

## Chạy thử trên máy

```
python3 -m http.server
```

Mở `http://localhost:8000`.

## Trước khi công bố

- Gọi thử từng số trong bảng "Gọi cho người thật" (cuối file `index.html`). Số và giờ trực có thể thay đổi, nên kiểm tra lại vài tháng một lần.
- Nhờ một người làm về tâm lý nghe qua các lời nhắn.
- Xin phép người có giọng trong bản ghi. Nếu họ dưới 18 tuổi, xin phép cả phụ huynh.

## Các file

| File | Dùng để |
|---|---|
| `noi-dung.js` | Tên nút và danh sách ghi âm |
| `index.html` | Hai màn hình và bảng số điện thoại |
| `style.css` | Hình vẽ, màu, hiệu ứng |
| `app.js` | Trình phát và chuyển màn hình |

Font Mali dùng theo giấy phép SIL OFL (`fonts/OFL.txt`).
