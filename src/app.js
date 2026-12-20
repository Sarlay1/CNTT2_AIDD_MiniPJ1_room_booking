// Đặt lịch phòng họp tầng 3. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData } = require('./store');
const { today, isDate, formatDate } = require('./dates');
const { timeRange } = require('./time');
const { book, cancel, available } = require('./booking');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js rooms                                                           danh sách phòng',
  '  node src/app.js schedule [YYYY-MM-DD]                                           lịch đặt của một ngày',
  '  node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>   đặt phòng',
  '  node src/app.js cancel <mã đặt>                                                 hủy một lịch đặt',
  '  node src/app.js available <ngày> <giờ> <số phút> [số người]                     tìm phòng trống',
];

function success(lines) {
  return { code: 0, lines };
}

function failure(message) {
  return { code: 1, errors: [message] };
}

function formatRoom(room) {
  return `${room.code} | ${room.name} | ${room.seats} chỗ`;
}

function schedule(date = today()) {
  if (!isDate(date)) return failure(`Ngày không hợp lệ: ${date}`);
  const bookings = readData('bookings')
    .filter(b => b.date === date)
    .sort((a, b) => a.start.localeCompare(b.start) || a.room.localeCompare(b.room));
  if (!bookings.length) return success([`Ngày ${formatDate(date)} không có lịch đặt`]);

  const names = new Map(readData('rooms').map(room => [room.code, room.name]));
  return success(bookings.map(b =>
    `${b.code} | ${b.room} ${names.get(b.room)} | ${timeRange(b)} | ${b.booked_by} | ${b.people} người`
  ));
}

function run(params) {
  const [command, ...args] = params;
  if (command === 'rooms') return success(readData('rooms').map(formatRoom));
  if (command === 'schedule') return schedule(args[0]);
  if (command === 'available') {
    const { error, rooms } = available(args);
    if (error) return failure(error);
    return success(rooms.length ? rooms.map(formatRoom) : ['Không còn phòng trống']);
  }
  if (command === 'book' || command === 'cancel') {
    const result = command === 'book' ? book(args) : cancel(args[0]);
    return result.error ? failure(result.error) : success([result.message]);
  }
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
