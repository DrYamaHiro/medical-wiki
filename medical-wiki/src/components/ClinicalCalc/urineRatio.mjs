// Compare decimal inputs as rational numbers before formatting.
function decimal(text) {
  const match = /^(\d{1,12})(?:\.(\d{1,10}))?$/.exec(text);
  if (!match) return null;
  const fraction = match[2] || '';
  return [BigInt(match[1] + fraction), 10n ** BigInt(fraction.length)];
}

export function urineRatio(kind, value, unit, creatinine) {
  const a = decimal(value);
  const b = decimal(creatinine);
  if (!a || !b || !b[0]) return null;
  const albumin = kind === 'UACR';
  if (!albumin && kind !== 'UPCR') return null;
  if (unit !== 'mg/dL' && !(albumin && unit === 'mg/L')) return null;
  const factor = albumin ? (unit === 'mg/L' ? 100n : 1000n) : 1n;
  const n = a[0] * b[1] * factor;
  const d = b[0] * a[1];
  const [low, high] = albumin ? [3000n, 30000n] : [15n, 50n];
  const group = n * 100n < low * d ? 'A1' : n * 100n < high * d ? 'A2' : 'A3';
  // Truncate at four decimals so a displayed value cannot cross a cutoff.
  const scaled = n * 10000n / d;
  const digits = String(scaled % 10000n).padStart(4, '0').replace(/0+$/, '');
  const text = n && !scaled ? '<0.0001' :
    String(scaled / 10000n) + (digits ? '.' + digits : '');
  return { group, text };
}
