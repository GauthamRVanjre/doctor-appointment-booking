import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const prefix = 'clinic_booking_';
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/;
const shared = globalThis as typeof globalThis & { clinicHistorySecret?: Buffer };

function signature(id: string) {
  const secret = process.env.BOOKING_APPROVAL_SECRET ||
    (shared.clinicHistorySecret ??= randomBytes(32));
  return createHmac('sha256', secret).update(`appointment-history:${id}`).digest('hex');
}

export function appointmentCookie(id: string, secure: boolean) {
  return `${prefix}${id}=${signature(id)}; HttpOnly; SameSite=Lax; Path=/my-appointments; Max-Age=2592000${secure ? '; Secure' : ''}`;
}

export function appointmentIds(cookies: { name: string; value: string }[]) {
  const ids: string[] = [];
  for (const { name, value } of cookies) {
    if (!name.startsWith(prefix)) continue;
    const id = name.slice(prefix.length);
    if (uuid.test(id) && /^[0-9a-f]{64}$/.test(value) &&
      timingSafeEqual(Buffer.from(value, 'hex'), Buffer.from(signature(id), 'hex'))) {
      ids.push(id);
    }
    if (ids.length === 30) break;
  }
  return [...new Set(ids)];
}

export type Appointment = { id: string; starts_at: string; timezone: string };
