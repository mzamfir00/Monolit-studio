// Public tracking pages of the couriers the workshop uses, keyed by the courier name stored on the order.
// Check these links against each courier's site when a contract is signed; an unknown courier gets no link.

const TRACKING: Array<{ match: RegExp; url: (awb: string) => string }> = [
  { match: /sameday|easybox/i, url: (awb) => `https://sameday.ro/#awb=${awb}` },
  { match: /fan/i, url: (awb) => `https://www.fancourier.ro/awb-tracking/?tracking=${awb}` },
  { match: /cargus/i, url: (awb) => `https://www.cargus.ro/personal/urmareste-coletul/?tracking_number=${awb}` },
  { match: /dpd/i, url: (awb) => `https://tracking.dpd.ro/?shipmentNumber=${awb}` },
  { match: /gls/i, url: (awb) => `https://gls-group.com/RO/ro/urmarire-colet?match=${awb}` },
];

/** Courier tracking link, or null for test AWBs and couriers without a known page. */
export function courierTrackingUrl(courierName: string | null, awb: string | null, provider?: string | null): string | null {
  if (!courierName || !awb || provider === "mock" || /test/i.test(courierName)) return null;
  const courier = TRACKING.find((entry) => entry.match.test(courierName));
  return courier ? courier.url(encodeURIComponent(awb)) : null;
}

/** Working days added to a date (Saturday and Sunday skipped). */
export function addWorkingDays(from: Date, days: number): Date {
  const date = new Date(from);
  for (let added = 0; added < days;) {
    date.setDate(date.getDate() + 1);
    if (date.getDay() !== 0 && date.getDay() !== 6) added++;
  }
  return date;
}
