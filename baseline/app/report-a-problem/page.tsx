import type { Metadata } from 'next';
import { ClinicHeader } from '@/components/ClinicHeader';
import { ReportProblemForm } from '@/components/ReportProblemForm';

export const metadata: Metadata = { title: 'Report a problem | Doc Care' };

export default function ReportProblemPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 sm:px-10 lg:px-14">
      <ClinicHeader current="/report-a-problem" />
      <main className="mx-auto max-w-xl py-10 sm:py-14">
        <h1 className="text-2xl font-semibold tracking-tight">Report a problem</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tell us what happened while using Doc Care. Leave out names and medical details.</p>
        <ReportProblemForm />
      </main>
    </div>
  );
}
