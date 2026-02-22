/**
 * Minimal cron expression matcher (minute-level precision).
 * Supports: * (wildcard), N (exact), N-M (range), N/S (step), a,b,c (list)
 * Field order: minute hour day-of-month month day-of-week
 */

function parseField(field: string, min: number, max: number): Set<number> {
  const result = new Set<number>();

  const parts = field.split(",");
  for (const part of parts) {
    if (part === "*") {
      for (let i = min; i <= max; i++) result.add(i);
      continue;
    }
    if (part.includes("/")) {
      const [rangeStr, stepStr] = part.split("/");
      const step = parseInt(stepStr, 10);
      let start = min, end = max;
      if (rangeStr !== "*") {
        if (rangeStr.includes("-")) {
          [start, end] = rangeStr.split("-").map(Number);
        } else {
          start = parseInt(rangeStr, 10);
        }
      }
      for (let i = start; i <= end; i += step) result.add(i);
      continue;
    }
    if (part.includes("-")) {
      const [a, b] = part.split("-").map(Number);
      for (let i = a; i <= b; i++) result.add(i);
      continue;
    }
    result.add(parseInt(part, 10));
  }
  return result;
}

export function matchesNow(expression: string, now: Date): boolean {
  const fields = expression.trim().split(/\s+/);
  if (fields.length !== 5) return false;

  const [minF, hourF, domF, monF, dowF] = fields;

  const minute = now.getMinutes();
  const hour = now.getHours();
  const dom = now.getDate();
  const month = now.getMonth() + 1;
  const dow = now.getDay();

  return (
    parseField(minF, 0, 59).has(minute) &&
    parseField(hourF, 0, 23).has(hour) &&
    parseField(domF, 1, 31).has(dom) &&
    parseField(monF, 1, 12).has(month) &&
    parseField(dowF, 0, 6).has(dow)
  );
}

export default { matchesNow };
