'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const fields = [
  { name: 'description', label: 'What happened?', maxLength: 1500, required: true },
  { name: 'expected_behavior', label: 'What did you expect?', maxLength: 1000, required: true },
  { name: 'reproduction_details', label: 'Steps to reproduce or error message (optional)', maxLength: 1500, required: false },
] as const;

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
    const values = Object.fromEntries(fields.map(({ name }) => [name, String(form.get(name) ?? '').trim()]));
    if (!values.description || !values.expected_behavior) {
      setError('Describe what happened and what you expected.');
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
      {fields.map(({ name, label, maxLength, required }) => (
        <div key={name}>
          <label htmlFor={name} className="block text-sm font-semibold">{label}</label>
          <textarea id={name} name={name} required={required} maxLength={maxLength} rows={3} disabled={pending}
            className="mt-2 block w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-ring" />
        </div>
      ))}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>{pending ? 'Submitting…' : 'Submit report'}</Button>
    </form>
  );
}
