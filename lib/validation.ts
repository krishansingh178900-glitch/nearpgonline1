export function isValidIndianMobile(value: string): boolean {
  const cleaned = value.replace(/\s+/g, "");
  return /^[6-9]\d{9}$/.test(cleaned);
}

export function getTomorrowDateString(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split("T")[0];
}
