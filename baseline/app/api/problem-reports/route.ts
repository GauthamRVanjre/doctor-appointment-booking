export const runtime = 'nodejs';

const maxBytes = 20_000;
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const origin = request.headers.get('origin');
  if (origin !== new URL(request.url).origin) {
    return Response.json({ error: 'Invalid origin' }, { status: 403 });
  }
  const key = request.headers.get('idempotency-key') ?? '';
  if (!uuid.test(key) || request.headers.get('content-type') !== 'application/json' ||
      Number(request.headers.get('content-length')) > maxBytes) {
    return Response.json({ error: 'Invalid submission' }, { status: 400 });
  }
  let fields: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (Buffer.byteLength(raw) > maxBytes) throw new Error();
    fields = JSON.parse(raw);
    if (!fields || typeof fields !== 'object' || Array.isArray(fields)) throw new Error();
  } catch {
    return Response.json({ error: 'Invalid submission' }, { status: 400 });
  }
  const description = typeof fields.description === 'string' ? fields.description.trim() : '';
  const expected = typeof fields.expected_behavior === 'string' ? fields.expected_behavior.trim() : '';
  const details = typeof fields.reproduction_details === 'string' ? fields.reproduction_details.trim() : '';
  if (!description || description.length > 1500 || !expected || expected.length > 1000 || details.length > 1500) {
    return Response.json({ error: 'Invalid submission' }, { status: 400 });
  }

  try {
    const url = new URL(process.env.INVESTIGATION_REPORTS_URL ?? '');
    const token = process.env.INVESTIGATION_REPORTS_TOKEN;
    const local = !process.env.VERCEL && ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
    if (!token || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) throw new Error();
    const response = await fetch(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
      body: JSON.stringify({ product_key: 'doc-care', description, expected_behavior: expected, reproduction_details: details }),
      signal: AbortSignal.timeout(6000),
      redirect: 'error',
      cache: 'no-store',
    });
    if (response.status === 200 || response.status === 201) return Response.json({ ok: true });
    if (response.status === 409) return Response.json({ error: 'Submission conflict' }, { status: 409 });
  } catch {
    // Preserve the user's draft on failure and allow retry with the same submission key.
  }
  return Response.json({ error: 'Report intake unavailable' }, { status: 503 });
}
