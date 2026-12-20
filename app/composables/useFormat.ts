/** Locale-aware display helpers. Stored values stay machine-readable (minutes, ISO dates). */
export function useFormat() {
  const { locale, t } = useI18n();

  // Gregorian calendar and Latin digits in both languages keeps times/dates unambiguous.
  const tag = computed(() =>
    locale.value === "ar" ? "ar-EG-u-ca-gregory-nu-latn" : "en-US",
  );

  const pad2 = (n: number) => String(n).padStart(2, "0");

  const duration = (minutes: number) => {
    const abs = Math.abs(Math.round(minutes));
    return t("duration.hm", { h: Math.floor(abs / 60), m: pad2(abs % 60) });
  };
  /** Always carries an explicit + or − so direction never relies on color alone. */
  const signedDuration = (minutes: number) =>
    `${minutes < 0 ? "−" : "+"}${duration(minutes)}`;

  const parse = (iso: string) => {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y!, (m ?? 1) - 1, d);
  };
  const date = (iso: string) =>
    new Intl.DateTimeFormat(tag.value, {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(parse(iso));
  const dateLong = (iso: string) =>
    new Intl.DateTimeFormat(tag.value, { weekday: "long", month: "short", day: "numeric", year: "numeric" }).format(parse(iso));
  const month = (iso: string) =>
    new Intl.DateTimeFormat(tag.value, {
      month: "long",
      year: "numeric",
    }).format(parse(iso));
  /** "22 Nov – 21 Dec" for the work month containing `iso` */
  const period = (iso: string) => {
    const { start, end } = workPeriod(iso);
    const f = new Intl.DateTimeFormat(tag.value, { day: "numeric", month: "short" });
    return `${f.format(parse(start))} – ${f.format(parse(end))}`;
  };
  /** "13 Jul 2026 – 12 Jul 2027" for the work year containing `iso` */
  const yearRange = (iso: string) => {
    const { start, end } = workYear(iso);
    return `${date(start)} – ${date(end)}`;
  };
  /** "Dec 26": the month a work month ends in, for compact chart labels */
  const monthShort = (iso: string) =>
    new Intl.DateTimeFormat(tag.value, { month: "short", year: "2-digit" }).format(parse(iso));
  const time = (d: Date) => new Intl.DateTimeFormat(tag.value, { hour: "numeric", minute: "2-digit" }).format(d);
  const dayShort = (d: Date) =>
    new Intl.DateTimeFormat(tag.value, { weekday: "short", month: "short", day: "numeric" }).format(d);
  const number = (n: number) => new Intl.NumberFormat(tag.value).format(n);

  return { tag, time, dayShort, dateLong, duration, signedDuration, date, month, monthShort, period, yearRange, number };
}