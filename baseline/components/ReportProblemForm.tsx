'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const categories = [
  { value: 'booking', label: 'Booking an appointment' },
  { value: 'my-appointments', label: 'My Appointments' },
  { value: 'other', label: 'Something else' },
] as const;

const fieldClass = 'mt-2 block w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-ring';

export function ReportProblemForm() {
  const submission = useRef<{ key: string; contents: string } | null>(null);
  const busy = useRef(false);
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = new FormData(event.currentTarget);
    const values = {
      description: String(form.get('subject') ?? '').trim(),
      category: String(form.get('category') ?? ''),
      expected_behavior: String(form.get('details') ?? '').trim(),
    };
    if (!values.description || !values.category || !values.expected_behavior) {
      setError('Enter a subject, choose where the issue happened, and describe the issue.');
      return;
    }
    const contents = JSON.stringify(values);
    if (submission.current?.contents !== contents) {
      submission.current = { key: crypto.randomUUID(), contents };
    }
    busy.current = true;
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/problem-reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submission.current.key },
        body: contents,
      });
      if (!response.ok) throw new Error('Submission failed');
      setSubmitted(true);
    } catch {
      setError('We couldn’t confirm your submission. Please try again.');
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  if (submitted) {
    return (
      <div className="mt-6 rounded-xl border border-border bg-card p-5">
        <p role="status" className="font-semibold">Report submitted</p>
        <Link href="/" className="mt-3 inline-block text-sm font-semibold text-primary underline">Back to Doc Care</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 space-y-5 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div>
        <label htmlFor="subject" className="block text-sm font-semibold">What happened?</label>
        <input id="subject" name="subject" type="text" required maxLength={120} disabled={pending}
          placeholder="e.g. I couldn’t confirm my appointment" className={fieldClass} />
      </div>
      <div>
        <label htmlFor="category" className="block text-sm font-semibold">Where did the problem happen?</label>
        <select id="category" name="category" defaultValue="" required disabled={pending} className={fieldClass}>
          <option value="" disabled>Select an area</option>
          {categories.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="details" className="block text-sm font-semibold">Describe the problem</label>
        <p id="details-hint" className="mt-1 text-sm text-muted-foreground">
          Tell us what you were trying to do, what happened, and what you expected.
        </p>
        <textarea id="details" name="details" aria-describedby="details-hint" required maxLength={1000}
          rows={4} disabled={pending} className={fieldClass} />
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Submitting…' : 'Submit report'}</Button>
    </form>
  );
}
