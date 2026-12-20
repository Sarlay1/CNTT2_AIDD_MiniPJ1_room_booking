# Kế hoạch triển khai ứng dụng đặt lịch phòng họp

**Spec:** `docs/specs/room-booking.md`

Chạy trong Git Bash từ gốc repo. Mỗi lệnh thử dùng một bản sao mới với ngày mặc định 18/12/2026. Trong kết quả bên dưới, dấu · phân cách các dòng. Chuỗi lệnh có mã thoát cho từng bước. Các ca chưa triển khai sẽ trượt khi chạy bộ test ở những task đầu.

### Task 1: Danh sách phòng

**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `run(params)` và `readData` có sẵn
- Produces: `formatRoom`, `success`, `failure` và lệnh rooms

Tách tạo kết quả thành công và lỗi khỏi việc in. Đọc tệp phòng, định dạng từng dòng theo thứ tự gốc. Giữ nguyên khối hướng dẫn cho lệnh lạ.

- Run: `node scripts/try.js rooms`
- Expected: `R301 | Sen | 4 chỗ` · `R302 | Mai | 8 chỗ` · `R303 | Đào | 12 chỗ`. mã thoát 0.

- Run: `npm test`
- Expected: 3 pass, 17 fail.

Dừng để đọc diff, kiểm tra cả tệp mới và đối chiếu kết quả với spec.

### Task 2: Lịch theo ngày

**Files:**
- Modify: `src/app.js`
- Create: `src/time.js`

**Interfaces:**
- Consumes: Task 1, `today`, `isDate`, `formatDate`
- Produces: `toMinutes`, `timeRange` và lệnh schedule

Mặc định ngày bị bỏ qua là hôm nay. Kiểm ngày và lọc lịch, sắp theo giờ rồi mã phòng. Ghép tên phòng từ tệp phòng. Tính giờ kết thúc theo phút và thêm số 0 ở đầu nếu cần.

- Run: `node scripts/try.js schedule`
- Expected: `D002 | R302 Mai | 08:30-10:00 | Thảo | 6 người` · `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người`. mã thoát 0.

- Run: `node scripts/try.js schedule 2026-12-21`
- Expected: `D004 | R301 Sen | 09:00-10:00 | Khánh | 4 người` · `D005 | R302 Mai | 09:30-10:30 | Vy | 5 người` · `D008 | R301 Sen | 10:00-10:30 | Long | 2 người` · `D006 | R302 Mai | 13:00-13:30 | Thảo | 2 người`. mã thoát 0.

- Run: `node scripts/try.js schedule 2026-12-19`
- Expected: `Ngày 19/12/2026 không có lịch đặt`. mã thoát 0.

- Run: `node scripts/try.js schedule 2026-02-30`
- Expected: `Ngày không hợp lệ: 2026-02-30`. mã thoát 1.

- Run: `npm test`
- Expected: 6 pass, 14 fail.

Dừng để đọc diff, kiểm tra cả tệp mới và đối chiếu kết quả với spec.

### Task 3: Đặt phòng và kiểm tra trùng giờ

**Files:**
- Modify: `src/app.js`
- Create: `src/booking.js`

**Interfaces:**
- Consumes: Task 1, Task 2, `writeData`, `weekday`
- Produces: `checkSlot`, `conflicts`, `book` và `normalizeCode`

Kiểm đủ tham số và tra mã phòng trước. Kiểm khung giờ và số người theo mục 3.3 của hợp đồng. Kiểm sức chứa rồi chọn lịch giao nhau bắt đầu sớm nhất. Cho phép hai lịch sát nhau. Chỉ khi hợp lệ mới sinh mã từ số lớn nhất, nối họ tên và ghi một lần.

- Run: `node scripts/try.js book r302 2026-12-21 10:30 60 5 Hà`
- Expected: `Đã đặt D010: R302 Mai, 21/12/2026 10:30-11:30, 5 người`. mã thoát 0.

- Run: `node scripts/try.js book R301 2026-12-24 14:00 240 4 Nguyễn Văn An + schedule 2026-12-24`
- Expected: `Đã đặt D010: R301 Sen, 24/12/2026 14:00-18:00, 4 người` · `D010 | R301 Sen | 14:00-18:00 | Nguyễn Văn An | 4 người`. mã thoát 0, sau đó mã thoát 0.

- Run: `node scripts/try.js book R399 2026-02-30`
- Expected: `Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>`. mã thoát 1.

- Run: `node scripts/try.js book r399 2026-02-30 09:15 45 0 Vy`
- Expected: `Không có phòng r399`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-02-30 09:15 45 0 Vy`
- Expected: `Ngày không hợp lệ: 2026-02-30`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-17 09:15 45 0 Vy`
- Expected: `Giờ không hợp lệ: 09:15 (cần HH:MM, phút 00 hoặc 30)`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-17 09:00 45 0 Vy`
- Expected: `Số phút không hợp lệ: 45 (bội của 30, từ 30 đến 240)`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-17 09:00 60 0 Vy`
- Expected: `Số người không hợp lệ: 0`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-17 07:30 60 5 Vy`
- Expected: `Không đặt được ngày đã qua: 17/12/2026`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-19 07:30 60 5 Vy`
- Expected: `Phòng chỉ mở thứ Hai đến thứ Sáu`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-21 17:30 60 5 Vy`
- Expected: `Ngoài giờ mở cửa 08:00-18:00`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-21 09:30 60 5 Vy`
- Expected: `Phòng R301 Sen chỉ có 4 chỗ`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-21 09:30 60 4 Vy`
- Expected: `Trùng lịch D004 (09:00-10:00) của Khánh`. mã thoát 1.

- Run: `node scripts/try.js book R301 2026-12-18 08:00 30 1 Vy`
- Expected: `Đã đặt D010: R301 Sen, 18/12/2026 08:00-08:30, 1 người`. mã thoát 0.

- Run: `node scripts/try.js book " r301 " 2026-12-24 07:30 60 4 An + schedule 2026-12-24`
- Expected: `Ngoài giờ mở cửa 08:00-18:00` · `Ngày 24/12/2026 không có lịch đặt`. mã thoát 1, sau đó mã thoát 0.

- Run: `node scripts/try.js book R302 2026-12-24 09:00 30 1 An + book R301 2026-12-24 09:00 30 1 Vy + schedule 2026-12-24`
- Expected: `Đã đặt D010: R302 Mai, 24/12/2026 09:00-09:30, 1 người` · `Đã đặt D011: R301 Sen, 24/12/2026 09:00-09:30, 1 người` · `D011 | R301 Sen | 09:00-09:30 | Vy | 1 người` · `D010 | R302 Mai | 09:00-09:30 | An | 1 người`. mã thoát 0, sau đó mã thoát 0, sau đó mã thoát 0.

- Run: `npm test`
- Expected: 17 pass, 3 fail.

Dừng để đọc diff, kiểm tra cả tệp mới và đối chiếu kết quả với spec.

### Task 4: Hủy lịch

**Files:**
- Modify: `src/app.js`
- Modify: `src/booking.js`

**Interfaces:**
- Consumes: Task 3, `normalizeCode`, `today`
- Produces: `cancel` và nhánh hủy trong CLI

Kiểm thiếu mã, mã không tồn tại rồi ngày đã qua. Xóa đúng phần tử tìm được. Kiểm lại lịch sau khi hủy và thử đặt lại cùng khung giờ.

- Run: `node scripts/try.js cancel d005`
- Expected: `Đã hủy D005`. mã thoát 0.

- Run: `node scripts/try.js cancel`
- Expected: `Cách dùng: node src/app.js cancel <mã đặt>`. mã thoát 1.

- Run: `node scripts/try.js cancel d099`
- Expected: `Không có lịch đặt d099`. mã thoát 1.

- Run: `node scripts/try.js cancel d001`
- Expected: `Không hủy được lịch đã qua: D001`. mã thoát 1.

- Run: `node scripts/try.js cancel D002 + schedule`
- Expected: `Đã hủy D002` · `D003 | R303 Đào | 14:00-16:00 | Quân | 10 người`. mã thoát 0, sau đó mã thoát 0.

- Run: `node scripts/try.js cancel D005 + book R302 2026-12-21 09:30 60 5 An`
- Expected: `Đã hủy D005` · `Đã đặt D010: R302 Mai, 21/12/2026 09:30-10:30, 5 người`. mã thoát 0, sau đó mã thoát 0.

- Run: `node scripts/try.js cancel " d001 " + schedule 2026-12-17`
- Expected: `Không hủy được lịch đã qua: D001` · `D001 | R301 Sen | 09:00-10:00 | Khánh | 3 người`. mã thoát 1, sau đó mã thoát 0.

- Run: `npm test`
- Expected: 20 pass, 0 fail.

Dừng để đọc diff, kiểm tra cả tệp mới và đối chiếu kết quả với spec.

### Task 5: Tìm phòng trống

**Files:**
- Modify: `src/app.js`
- Modify: `src/booking.js`
- Modify: `AGENTS.md`
- Create: `test/available.test.js`

**Interfaces:**
- Consumes: Task 1, Task 3, `formatRoom`, `checkSlot`, `conflicts`
- Produces: `available` và bộ kiểm thử lệnh tra cứu

Dùng chung kiểm tra thời gian, mặc định số người là 1. Lọc theo sức chứa và loại phòng có lịch giao nhau. Giữ thứ tự danh sách phòng. Bổ sung hướng dẫn CLI và ví dụ vào quy ước. Thêm sáu ca kiểm tra độc lập trên bản sao, gồm cả trường hợp dữ liệu giữ nguyên.

- Run: `node scripts/try.js available 2026-12-21 09:30 60`
- Expected: `R303 | Đào | 12 chỗ`. mã thoát 0.

- Run: `node scripts/try.js available 2026-12-21 10:30 60 5`
- Expected: `R302 | Mai | 8 chỗ` · `R303 | Đào | 12 chỗ`. mã thoát 0.

- Run: `node scripts/try.js available 2026-12-22 10:30 30 9`
- Expected: `Không còn phòng trống`. mã thoát 0.

- Run: `node scripts/try.js available 2026-12-22 10:30 30`
- Expected: `R301 | Sen | 4 chỗ` · `R302 | Mai | 8 chỗ`. mã thoát 0.

- Run: `node scripts/try.js available 2026-12-19 09:00 30`
- Expected: `Phòng chỉ mở thứ Hai đến thứ Sáu`. mã thoát 1.

- Run: `node scripts/try.js available 2026-12-21 17:30 60`
- Expected: `Ngoài giờ mở cửa 08:00-18:00`. mã thoát 1.

- Run: `node scripts/try.js available 2026-12-21 10:30 30 0`
- Expected: `Số người không hợp lệ: 0`. mã thoát 1.

- Run: `node scripts/try.js available 2026-12-21`
- Expected: `Cách dùng: node src/app.js available <ngày> <giờ> <số phút> [số người]`. mã thoát 1.

- Run: `node scripts/try.js available 2026-12-24 17:30 30 12 + schedule 2026-12-24`
- Expected: `R303 | Đào | 12 chỗ` · `Ngày 24/12/2026 không có lịch đặt`. mã thoát 0, sau đó mã thoát 0.

- Run: `npm test`
- Expected: 26 pass, 0 fail.

Dừng để đọc diff, kiểm tra cả tệp mới và đối chiếu kết quả với spec.
