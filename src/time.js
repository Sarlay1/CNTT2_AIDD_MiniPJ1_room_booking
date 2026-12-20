function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function timeRange({ start, minutes }) {
  const end = toMinutes(start) + minutes;
  const hours = String(Math.floor(end / 60)).padStart(2, '0');
  const mins = String(end % 60).padStart(2, '0');
  return `${start}-${hours}:${mins}`;
}

module.exports = { toMinutes, timeRange };
