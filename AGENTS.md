# Quy ước cho ứng dụng đặt lịch phòng họp tầng 3

## Lệnh

- Chạy trong Git Bash tại thư mục gốc của repo với Node.js 18 trở lên.
- `npm test` chạy bộ kiểm thử hợp đồng.
- `node scripts/try.js rooms` liệt kê các phòng.
- `node scripts/try.js schedule 2026-12-21` xem lịch trong ngày.
- `node scripts/try.js book R302 2026-12-21 10:30 60 5 Hà` thử đặt phòng ngay sau một cuộc họp.
- `node scripts/try.js cancel D005` thử hủy lịch.
- `node scripts/try.js available 2026-12-21 10:30 60 5` tìm phòng trống đủ chỗ cho 5 người trong một giờ.

## Cấu trúc thư mục

- `src/app.js` chứa hướng dẫn sử dụng, hàm `run(params)` và phần in kết quả ra terminal.
- `src/store.js` đọc và ghi JSON. `src/dates.js` cung cấp các hàm xử lý ngày.
- `data/rooms.json` lưu phòng và sức chứa. `data/bookings.json` lưu lịch theo thứ tự đặt.
- `docs/contract.md` quy định hành vi bốn lệnh. `test/contract.test.js` kiểm tra hợp đồng.
- `scripts/try.js` chạy trên bản sao dữ liệu, mặc định lấy ngày 18/12/2026 nếu chưa đặt `TODAY`.

## Quy ước code

- Dùng Node.js thuần, CommonJS, thụt lề 2 dấu cách và giữ cách đặt tên của mã hiện có.
- Chỉ đọc và ghi dữ liệu qua `readData` và `writeData` để tôn trọng biến `APP_DATA`. Chỉ ghi sau khi mọi kiểm tra đều đạt.
- Lấy ngày hiện tại qua `today()`. Dùng `isDate` để kiểm tra ngày, `weekday` để xác định thứ và `formatDate` để hiển thị ngày.
- Bỏ khoảng trắng hai đầu mã phòng và mã đặt, so khớp không phân biệt hoa thường. Khi báo không tìm thấy, giữ kiểu chữ người dùng nhập.
- Kiểm lỗi theo thứ tự trong hợp đồng và dừng ở lỗi đầu tiên. Giữ nguyên từng chữ, dấu câu, khoảng trắng và thứ tự các dòng kết quả.
- Hàm `run(params)` trả `code` bằng 0 cùng `lines` khi thành công hoặc 1 cùng `errors` khi lỗi. Để phần gọi CLI in qua `console.log` hoặc `console.error` tương ứng.

## Không được làm

- Không sửa tay `data/`. Luôn dùng `scripts/try.js` khi thử đặt hoặc hủy để tránh thay đổi dữ liệu thật.
- Không sửa `docs/contract.md`, `test/contract.test.js`, `scripts/try.js` hoặc `package.json`.
- Không cài thêm gói npm, không tự commit và không làm trước task tiếp theo.
