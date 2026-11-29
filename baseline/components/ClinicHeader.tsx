import Link from 'next/link';
import { ClinicBrand } from './ClinicBrand';

const links = [
  { href: '/report-a-problem', label: 'Report a problem' },
  { href: '/my-appointments', label: 'Demo Appointments' },
] as const;

export function ClinicHeader({ current }: { current?: (typeof links)[number]['href'] }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-b border-border py-5 sm:py-7">
      <Link href="/" aria-label="Doc Care home" className="rounded-md focus-visible:outline-ring">
        <ClinicBrand />
      </Link>
      <nav aria-label="Clinic" className="flex flex-wrap items-center gap-1 sm:gap-3">
        {links.map(({ href, label }) => (
          <Link key={href} href={href} prefetch={href === '/my-appointments' ? false : undefined} aria-current={current === href ? 'page' : undefined}
            className={`rounded-lg px-2.5 py-2 text-sm font-semibold focus-visible:outline-ring sm:px-3 ${current === href ? 'bg-secondary text-primary' : 'hover:bg-secondary'}`}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
