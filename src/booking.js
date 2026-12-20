const { readData, writeData } = require('./store');
const { today, isDate, weekday, formatDate } = require('./dates');
const { toMinutes, timeRange } = require('./time');

function normalizeCode(value) {
  return value.trim().toUpperCase();
}

function checkSlot(date, start, duration, count) {
  if (!isDate(date)) return { error: `Ngày không hợp lệ: ${date}` };
  if (!/^([01]\d|2[0-3]):(00|30)$/.test(start)) {
    return { error: `Giờ không hợp lệ: ${start} (cần HH:MM, phút 00 hoặc 30)` };
  }
  const minutes = Number(duration);
  if (!/^\d+$/.test(duration) || minutes < 30 || minutes > 240 || minutes % 30 !== 0) {
    return { error: `Số phút không hợp lệ: ${duration} (bội của 30, từ 30 đến 240)` };
  }
  const people = Number(count);
  if (!/^\d+$/.test(count) || !Number.isSafeInteger(people) || people < 1) {
    return { error: `Số người không hợp lệ: ${count}` };
  }
  if (date < today()) return { error: `Không đặt được ngày đã qua: ${formatDate(date)}` };
  if (['T7', 'CN'].includes(weekday(date))) return { error: 'Phòng chỉ mở thứ Hai đến thứ Sáu' };
  const from = toMinutes(start);
  if (from < 8 * 60 || from + minutes > 18 * 60) return { error: 'Ngoài giờ mở cửa 08:00-18:00' };
  return { date, start, minutes, people };
}

function conflicts(booking, slot) {
  if (booking.date !== slot.date) return false;
  const a = toMinutes(booking.start);
  const b = toMinutes(slot.start);
  // Chỉ giao nhau khi mỗi cuộc họp bắt đầu trước lúc cuộc kia kết thúc.
  return a < b + slot.minutes && b < a + booking.minutes;
}

function book(args) {
  if (args.length < 6) {
    return { error: 'Cách dùng: node src/app.js book <mã phòng> <ngày> <giờ> <số phút> <số người> <người đặt>' };
  }
  const [rawRoom, date, start, duration, count, ...name] = args;
  const roomCode = normalizeCode(rawRoom);
  const room = readData('rooms').find(r => r.code === roomCode);
  if (!room) return { error: `Không có phòng ${rawRoom.trim()}` };

  const slot = checkSlot(date, start, duration, count);
  if (slot.error) return slot;
  if (slot.people > room.seats) {
    return { error: `Phòng ${room.code} ${room.name} chỉ có ${room.seats} chỗ` };
  }

  const bookings = readData('bookings');
  const clash = bookings
    .filter(b => b.room === room.code && conflicts(b, slot))
    .sort((a, b) => a.start.localeCompare(b.start))[0];
  if (clash) {
    return { error: `Trùng lịch ${clash.code} (${timeRange(clash)}) của ${clash.booked_by}` };
  }

  const max = bookings.reduce((n, b) => Math.max(n, Number(b.code.slice(1))), 0);
  const code = 'D' + String(max + 1).padStart(3, '0');
  bookings.push({ code, room: room.code, ...slot, booked_by: name.join(' ') });
  writeData('bookings', bookings);
  return { message: `Đã đặt ${code}: ${room.code} ${room.name}, ${formatDate(date)} ${timeRange(slot)}, ${slot.people} người` };
}

function cancel(rawCode) {
  if (rawCode === undefined) return { error: 'Cách dùng: node src/app.js cancel <mã đặt>' };
  const code = normalizeCode(rawCode);
  const bookings = readData('bookings');
  const index = bookings.findIndex(b => b.code === code);
  if (index === -1) return { error: `Không có lịch đặt ${rawCode.trim()}` };
  const booking = bookings[index];
  if (booking.date < today()) {
    return { error: `Không hủy được lịch đã qua: ${booking.code}` };
  }
  bookings.splice(index, 1);
  writeData('bookings', bookings);
  return { message: `Đã hủy ${booking.code}` };
}

function available(args) {
  if (args.length < 3 || args.length > 4) {
    return { error: 'Cách dùng: node src/app.js available <ngày> <giờ> <số phút> [số người]' };
  }
  const [date, start, duration, count = '1'] = args;
  const slot = checkSlot(date, start, duration, count);
  if (slot.error) return slot;
  const busy = new Set(readData('bookings').filter(b => conflicts(b, slot)).map(b => b.room));
  const rooms = readData('rooms').filter(room => room.seats >= slot.people && !busy.has(room.code));
  return { rooms };
}

module.exports = { book, cancel, available };
