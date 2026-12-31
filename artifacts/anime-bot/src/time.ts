/** فرق المنطقة الزمنية عن UTC بالدقائق عند لحظة معينة. */
function offsetMinutes(date: Date, timeZone: string): number {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
    })
      .formatToParts(date)
      .map((p) => [p.type, Number(p.value)]),
  ) as Record<string, number>;
  const local = Date.UTC(parts.year!, parts.month! - 1, parts.day!, parts.hour!, parts.minute!);
  return Math.round((local - Math.floor(date.getTime() / 60000) * 60000) / 60000);
}

function localMidnight(now: Date, timeZone: string, dayOffset: number): number {
  const local = new Date(now.getTime() + offsetMinutes(now, timeZone) * 60000);
  const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + dayOffset);
  // نحسب الفرق من جديد عند منتصف الليل نفسه، لأن التوقيت الصيفي قد يتغير بينهما.
  const guess = midnight - offsetMinutes(now, timeZone) * 60000;
  return (midnight - offsetMinutes(new Date(guess), timeZone) * 60000) / 1000;
}

/** بداية ونهاية اليوم المحلي بالثواني، بعد dayOffset يوم من الآن. */
export function dayRange(now: Date, timeZone: string, dayOffset = 0): { from: number; to: number } {
  return {
    from: localMidnight(now, timeZone, dayOffset),
    to: localMidnight(now, timeZone, dayOffset + 1),
  };
}
