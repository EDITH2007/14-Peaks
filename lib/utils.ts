export function cn(...classes: (string | undefined | null | boolean)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat().format(num);
}

export function formatHeight(meters: number): string {
  return `${meters.toLocaleString()}m`;
}
