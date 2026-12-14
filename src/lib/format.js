export const toArabicDigits = (f) =>
  String(f).replace(/\d/g, (l) => '٠١٢٣٤٥٦٧٨٩'[+l]);

export const padArabic2 = (f) => toArabicDigits(String(f).padStart(2, '0'));

const clamp01 = (f) => Math.min(1, Math.max(0, f));

export const rangeProgress = (f, l, u) => clamp01((f - l) / (u - l));
