// Defensive: Hermes' Intl coverage has historically varied by RN version/platform build.
// If Intl.NumberFormat/DateTimeFormat ever throws in some runtime, fall back to a plain
// manual format rather than crashing the screen.

export function formatSar(amount: number): string {
  try {
    return new Intl.NumberFormat("ar-SA", { style: "currency", currency: "SAR", maximumFractionDigits: 2 }).format(
      amount,
    );
  } catch {
    return `${amount.toFixed(2)} ر.س`;
  }
}

export function formatWeight(grams: number): string {
  if (grams >= 1000) {
    const kg = grams / 1000;
    try {
      return `${kg.toLocaleString("ar-SA", { maximumFractionDigits: 2 })} كجم`;
    } catch {
      return `${kg.toFixed(2)} كجم`;
    }
  }
  return `${grams} جم`;
}

export function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("ar-SA", { year: "numeric", month: "long", day: "numeric" });
  } catch {
    return new Date(iso).toDateString();
  }
}
