const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawnSync } = require('node:child_process');

const root = path.join(__dirname, '..');

function query(t, args, expected, code = 0) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'available-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const data = path.join(root, 'data');
  fs.cpSync(data, dir, { recursive: true });
  const result = spawnSync(process.execPath, ['src/app.js', 'available', ...args], {
    cwd: root, encoding: 'utf8', env: { ...process.env, TODAY: '2026-12-18', APP_DATA: dir },
  });
  assert.equal(result.status, code);
  assert.equal(result.stdout.replace(/\r\n/g, '\n'), code === 0 ? expected + '\n' : '');
  assert.equal(result.stderr.replace(/\r\n/g, '\n'), code === 1 ? expected + '\n' : '');
  for (const file of ['rooms.json', 'bookings.json']) {
    assert.deepEqual(fs.readFileSync(path.join(dir, file)), fs.readFileSync(path.join(data, file)));
  }
}

test('available: bỏ số người, bỏ cả phòng bị trùng một phần', t => {
  query(t, ['2026-12-21', '09:00', '60'], 'R303 | Đào | 12 chỗ');
});

test('available: bắt đầu ngay khi cuộc họp trước kết thúc, đủ chỗ', t => {
  query(t, ['2026-12-21', '10:30', '60', '8'], 'R302 | Mai | 8 chỗ\nR303 | Đào | 12 chỗ');
});

test('available: phòng duy nhất đủ chỗ đang bận', t => {
  query(t, ['2026-12-22', '10:30', '30', '9'], 'Không còn phòng trống');
});

test('available: khung giờ kết thúc đúng 18:00', t => {
  query(t, ['2026-12-18', '17:30', '30', '12'], 'R303 | Đào | 12 chỗ');
});

test('available: cuối tuần được kiểm trước giờ mở cửa', t => {
  query(t, ['2026-12-20', '07:00', '60'], 'Phòng chỉ mở thứ Hai đến thứ Sáu', 1);
});

test('available: số người phải là số nguyên', t => {
  query(t, ['2026-12-21', '09:00', '60', '1.5'], 'Số người không hợp lệ: 1.5', 1);
});
