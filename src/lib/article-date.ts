const MONTHS: Record<string, string> = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

/** Keep editorial calendar dates stable across local timezones and Workers. */
export function toIsoDate(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const date = value.trim();
  const iso = date.match(/^(\d{4})-(\d{2})-(\d{2})(?:$|T)/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;

  const named = date.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (!named) return undefined;
  const month = MONTHS[named[1].slice(0, 3).toLowerCase()];
  const day = Number(named[2]);
  if (!month || day < 1 || day > 31) return undefined;
  return `${named[3]}-${month}-${String(day).padStart(2, '0')}`;
}
