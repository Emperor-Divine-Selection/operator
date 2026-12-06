export function formatPrice(cents: number): string {
  return `¥${(cents / 100).toFixed(2)}`;
}

export function formatPriceRange(
  minCents: number,
  maxCents: number,
  skuCount: number,
): string {
  if (skuCount <= 0 || (minCents <= 0 && maxCents <= 0)) {
    return "—";
  }
  if (minCents === maxCents) {
    return formatPrice(minCents);
  }
  return `${formatPrice(minCents)} – ${formatPrice(maxCents)}`;
}

export function formatDateTime(value: string): string {
  if (!value) {
    return "—";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("zh-CN", { hour12: false });
}
