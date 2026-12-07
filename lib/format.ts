// Number and money formatting shared by server pages and client charts.

/** How values are written. Plain data, so server pages can pass it to these client charts. */
export type Unit = { kind: "money"; currency: string } | { kind: "count" };

export function formatters(unit: Unit) {
  if (unit.kind === "count") {
    return {
      full: (n: number) => Math.round(n).toLocaleString("en"),
      compact: (n: number) => (n >= 10000 ? new Intl.NumberFormat("en", { notation: "compact" }).format(n) : Math.round(n).toLocaleString("en")),
    };
  }
  const full = new Intl.NumberFormat("en", { style: "currency", currency: unit.currency, currencyDisplay: "code", maximumFractionDigits: 0 });
  const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
  return { full: (n: number) => full.format(n).replace(/\u00a0/g, " "), compact: (n: number) => compact.format(n) };
}

export function money(n: number, currency: string) {
  return formatters({ kind: "money", currency }).full(n);
}
