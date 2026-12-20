# Đặt lịch phòng họp tầng 3

Người duyệt: Codex · Trạng thái: đã duyệt kỹ thuật

Chủ đề và thiết kế lệnh tra cứu đã được người dùng xác nhận. Codex đối chiếu tiêu chí với hợp đồng và dữ liệu mẫu. Bản này chưa có bước tự duyệt AI-0 của sinh viên.

## User story

Là lễ tân tầng 3, mình muốn xem lịch, đặt, hủy và tìm phòng trống đủ chỗ trong cả khoảng giờ được hỏi, để trả lời khách ngay và tránh đặt trùng phòng.

## Tiêu chí chấp nhận

Chạy độc lập từng tiêu chí trên bản sao dữ liệu với hôm nay là 18/12/2026. Dấu `+` nối các lệnh trên cùng bản sao. Mỗi đoạn kết quả ứng với một dòng, theo đúng thứ tự. Bỏ qua nhãn lệnh của chương trình thử. Thành công dùng stdout. Lỗi dùng stderr, dừng ở lỗi đầu tiên và giữ nguyên dữ liệu.

Giữ nguyên bốn lệnh và thứ tự kiểm tra trong `docs/contract.md`. Mã phòng và mã đặt được bỏ khoảng trắng hai đầu và so khớp không phân biệt hoa thường. Khi không tìm thấy thì giữ kiểu chữ đã nhập. Khi tìm thấy thì dùng mã trong dữ liệu.

Lệnh `available <ngày> <giờ> <số phút> [số người]` chỉ đọc dữ liệu. Nhận ba hoặc bốn đối số. Nếu bỏ số người thì xét mọi phòng. Kiểm tra ngày, giờ, thời lượng, số người nếu có, ngày đã qua, cuối tuần và giờ mở cửa như khi đặt. Lọc phòng đủ chỗ và trống suốt khoảng họp. Hai cuộc họp sát giờ được phép. In như lệnh `rooms` theo thứ tự tệp phòng. Nếu không có kết quả, in `Không còn phòng trống` và trả mã 0.

### Danh sách phòng

1. `node scripts/try.js rooms` → `R301 | Sen | 4 chỗ` · `R302 | Mai | 8 chỗ` · `R303 | Đào | 12 chỗ`. mã thoát 0.

### Lịch theo ngày

2. `node scripts/try.js schedule` → `D002 | R302 Mai | 08:30-10:00 | Thảo | 6 người` · `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người`. mã thoát 0.
3. `node scripts/try.js schedule 2026-12-21` → `D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người` · `D005 | R302 Mai | 09:30-10:30 | Vy | 5 người` · `D008 | R301 Sen | 10:00-10:30 | Long | 2 người` · `D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người`. mã thoát 0.
4. `node scripts/try.js schedule 2026-12-19` → `Ngày 19/12/2026 không có lịch đặt`. mã thoát 0.
5. `node scripts/try.js schedule 2026-02-30` → `Ngày không hợp lệ: 2026-02-30`. mã thoát 1.

### Đặt phòng và kiểm tra trùng giờ

6. `node scripts/try.js book r302 2026-12-21 10:30 60 5 Hà` → `Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người`. mã thoát 0.
7. `node scripts/try.js book R301 2026-12-24 14:00 240 4 Nguyễn Văn An + schedule 2026-12-24` → `Đã đặt D010: R301 Sen, 24/12/2026 14:00-18:00, 4 người` · `D010 | R301 Sen | 14:00-18:00 | Nguyễn Văn An | 4 người`. mã thoát 0, sau đó mã thoát 0.
8. `node scripts/try.js book R399 2026-02-30` → `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>`. mã thoát 1.
9. `node scripts/try.js book r399 2026-02-30 09:15 45 0 Vy` → `Không có phòng r399`. mã thoát 1.
10. `node scripts/try.js book R301 2026-02-30 09:15 45 0 Vy` → `Ngày không hợp lệ: 2026-02-30`. mã thoát 1.
11. `node scripts/try.js book R301 2026-12-17 09:15 45 0 Vy` → `Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)`. mã thoát 1.
12. `node scripts/try.js book R301 2026-12-17 09:00 45 0 Vy` → `Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)`. mã thoát 1.
13. `node scripts/try.js book R301 2026-12-17 09:00 60 0 Vy` → `Số người không hợp lệ: 0`. mã thoát 1.
14. `node scripts/try.js book R301 2026-12-17 07:30 60 5 Vy` → `Không đặt được ngày đã qua: 17/12/2026`. mã thoát 1.
15. `node scripts/try.js book R301 2026-12-19 07:30 60 5 Vy` → `Phòng chỉ mở thứ Hai đến thứ Sáu`. mã thoát 1.
16. `node scripts/try.js book R301 2026-12-21 17:30 60 5 Vy` → `Ngoài giờ mở cửa 08:00-18:00`. mã thoát 1.
17. `node scripts/try.js book R301 2026-12-21 09:30 60 5 Vy` → `Phòng R301 Sen chỉ có 4 chỗ`. mã thoát 1.
18. `node scripts/try.js book R301 2026-12-21 09:30 60 4 Vy` → `Trùng lịch D004 (09:00-10:00) của Khánh`. mã thoát 1.
19. `node scripts/try.js book R301 2026-12-18 08:00 30 1 Vy` → `Đã đặt D010: R301 Sen, 18/12/2026 08:00-08:30, 1 người`. mã thoát 0.
20. `node scripts/try.js book " r301 " 2026-12-24 07:30 60 4 An + schedule 2026-12-24` → `Ngoài giờ mở cửa 08:00-18:00` · `Ngày 24/12/2026 không có lịch đặt`. mã thoát 1, sau đó mã thoát 0.
21. `node scripts/try.js book R302 2026-12-24 09:00 30 1 An + book R301 2026-12-24 09:00 30 1 Vy + schedule 2026-12-24` → `Đã đặt D010: R302 Mai, 24/12/2026 09:00-09:30, 1 người` · `Đã đặt D011: R301 Sen, 24/12/2026 09:00-09:30, 1 người` · `D011 | R301 Sen | 09:00-09:30 | Vy | 1 người` · `D010 | R302 Mai | 09:00-09:30 | An | 1 người`. mã thoát 0, sau đó mã thoát 0, sau đó mã thoát 0.

### Hủy lịch

22. `node scripts/try.js cancel d005` → `Đã hủy D005`. mã thoát 0.
23. `node scripts/try.js cancel` → `Cách dùng: node src/app.js cancel <mã đặt>`. mã thoát 1.
24. `node scripts/try.js cancel d099` → `Không có lịch đặt d099`. mã thoát 1.
25. `node scripts/try.js cancel d001` → `Không hủy được lịch đã qua: D001`. mã thoát 1.
26. `node scripts/try.js cancel D002 + schedule` → `Đã hủy D002` · `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người`. mã thoát 0, sau đó mã thoát 0.
27. `node scripts/try.js cancel D005 + book R302 2026-12-21 09:30 60 5 An` → `Đã hủy D005` · `Đã đặt D010: R302 Mai, 21/12/2026 09:30-10:30, 5 người`. mã thoát 0, sau đó mã thoát 0.
28. `node scripts/try.js cancel " d001 " + schedule 2026-12-17` → `Không hủy được lịch đã qua: D001` · `D001 | R301 Sen | 09:00-10:00 | Khánh | 3 người`. mã thoát 1, sau đó mã thoát 0.

### Tìm phòng trống

29. `node scripts/try.js available 2026-12-21 09:30 60` → `R303 | Đào | 12 chỗ`. mã thoát 0.
30. `node scripts/try.js available 2026-12-21 10:30 60 5` → `R302 | Mai | 8 chỗ` · `R303 | Đào | 12 chỗ`. mã thoát 0.
31. `node scripts/try.js available 2026-12-22 10:30 30 9` → `Không còn phòng trống`. mã thoát 0.
32. `node scripts/try.js available 2026-12-22 10:30 30` → `R301 | Sen | 4 chỗ` · `R302 | Mai | 8 chỗ`. mã thoát 0.
33. `node scripts/try.js available 2026-12-19 09:00 30` → `Phòng chỉ mở thứ Hai đến thứ Sáu`. mã thoát 1.
34. `node scripts/try.js available 2026-12-21 17:30 60` → `Ngoài giờ mở cửa 08:00-18:00`. mã thoát 1.
35. `node scripts/try.js available 2026-12-21 10:30 30 0` → `Số người không hợp lệ: 0`. mã thoát 1.
36. `node scripts/try.js available 2026-12-21` → `Cách dùng: node src/app.js available <ngày> <giờ> <số phút> [số người]`. mã thoát 1.
37. `node scripts/try.js available 2026-12-24 17:30 30 12 + schedule 2026-12-24` → `R303 | Đào | 12 chỗ` · `Ngày 24/12/2026 không có lịch đặt`. mã thoát 0, sau đó mã thoát 0.

## Ngoài phạm vi

- Không quản lý phòng tầng 5 hay thay đổi danh mục phòng.
- Không tự đặt phòng, giữ chỗ hoặc đề xuất giờ khác khi tra cứu.
- Không phân tích cụm từ tự nhiên như “chiều mai”. Người dùng nhập ngày và giờ cụ thể.
