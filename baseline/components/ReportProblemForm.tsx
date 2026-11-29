import { Button } from '@/components/ui/button';

const categories = [
  { value: 'booking', label: 'Booking an appointment' },
  { value: 'my-appointments', label: 'Demo Appointments' },
  { value: 'other', label: 'Something else' },
] as const;

const fieldClass = 'mt-2 block w-full rounded-lg border border-input bg-background px-3 py-2 text-base focus-visible:outline-ring';

export function ReportProblemForm() {
  return (
    <div className="mt-6 rounded-xl border border-border bg-card p-5 sm:p-6">
      <p id="report-status" className="mb-5 text-sm text-muted-foreground">Report submission is currently unavailable.</p>
      <fieldset disabled aria-describedby="report-status" className="space-y-5">
        <div>
          <label htmlFor="subject" className="block text-sm font-semibold">What happened?</label>
          <input id="subject" name="subject" type="text" required maxLength={120}
            placeholder="e.g. I couldn’t confirm my appointment" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="category" className="block text-sm font-semibold">Where did the problem happen?</label>
          <select id="category" name="category" defaultValue="" required className={fieldClass}>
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
            rows={4} className={fieldClass} />
        </div>
        <Button type="button">Submit report</Button>
      </fieldset>
    </div>
  );
}
