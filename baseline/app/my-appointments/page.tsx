import type { Metadata } from 'next';
import Link from 'next/link';
import { ClinicHeader } from '@/components/ClinicHeader';
import { clinic } from '@/lib/booking/config';
import { postgresStore } from '@/lib/booking/postgres';
import { BookingService, type Appointment } from '@/lib/booking/service';

export const metadata: Metadata = { title: 'Demo Appointments | Doc Care' };
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function readAppointments(): Promise<Appointment[]> {
  if (process.env.DATABASE_URL || process.env.VERCEL) return postgresStore().appointments();
  const store = new BookingService();
  try {
    return store.appointments();
  } finally {
    store.close();
  }
}

export default async function MyAppointmentsPage() {
  let appointments: Appointment[] = [];
  let unavailable = false;
  try {
    appointments = await readAppointments();
  } catch {
    unavailable = true;
  }
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-10 lg:px-14">
      <ClinicHeader current="/my-appointments" />
      <main className="mx-auto max-w-3xl py-10 sm:py-14">
        <h1 className="text-2xl font-semibold tracking-tight">Demo Appointments</h1>
        <p className="mt-2 text-sm text-muted-foreground">All confirmed demo bookings.</p>
        {unavailable ? (
          <p role="alert" className="mt-6 rounded-xl border border-border bg-card p-5">Appointments are temporarily unavailable. Try refreshing the page.</p>
        ) : appointments.length === 0 ? (
          <div className="mt-6 rounded-xl border border-border bg-card p-5">
            <p>No confirmed demo appointments yet.</p>
            <Link href="/" className="mt-3 inline-block text-sm font-semibold text-primary underline">Book a demo appointment</Link>
          </div>
        ) : (
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {appointments.map(({ id, starts_at, timezone }) => (
              <li key={id} className="rounded-xl border border-border bg-card p-5">
                <h2 className="font-semibold">{clinic.doctorName}</h2>
                <p className="text-sm text-muted-foreground">{clinic.specialty}</p>
                <p className="mt-3 text-sm">
                  <time dateTime={new Date(starts_at).toISOString()}>
                    {new Intl.DateTimeFormat('en-IN', {
                      dateStyle: 'medium', timeStyle: 'short', timeZone: timezone,
                    }).format(new Date(starts_at))} IST
                  </time>
                </p>
                <p className="mt-2 text-sm font-medium text-primary">Confirmed</p>
                <p className="mt-2 break-all text-xs text-muted-foreground">Reference: {id}</p>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
