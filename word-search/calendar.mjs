const DAY = 86400000;
export function localDay(date = new Date()) {
  if (!(date instanceof Date) || !Number.isFinite(+date)) throw new RangeError('Invalid date');
  return [String(date.getFullYear()).padStart(4,'0'),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
}
export function dayIndex(key) {
  if (typeof key !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new RangeError('Invalid day');
  const d = new Date(key+'T00:00:00Z');
  if (!Number.isFinite(+d) || d.toISOString().slice(0,10)!==key) throw new RangeError('Invalid day');
  return +d / DAY;
}
export function shiftDay(key, delta) {
  if (!Number.isSafeInteger(delta)) throw new RangeError('Invalid day offset');
  const result = new Date((dayIndex(key)+delta)*DAY).toISOString();
  if (!/^\d{4}-/.test(result)) throw new RangeError('Invalid result');
  return result.slice(0,10);
}
export function consecutiveDays(today, isCleared) {
  let cursor = isCleared(today) ? today : shiftDay(today,-1), count=0;
  while (isCleared(cursor)) { count++; cursor=shiftDay(cursor,-1); }
  return count;
}
