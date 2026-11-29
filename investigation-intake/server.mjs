import { timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { Pool } from 'pg';

const { DATABASE_URL, INVESTIGATION_REPORTS_TOKEN, PORT = '3001' } = process.env;
if (!DATABASE_URL || !INVESTIGATION_REPORTS_TOKEN || INVESTIGATION_REPORTS_TOKEN.length < 32) {
  throw new Error('Set DATABASE_URL and an INVESTIGATION_REPORTS_TOKEN of at least 32 characters.');
}

const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 3,
  connectionTimeoutMillis: 3000,
  query_timeout: 4000,
});
pool.on('error', () => console.error('Idle report database connection failed.'));
const token = Buffer.from(`Bearer ${INVESTIGATION_REPORTS_TOKEN}`);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function reply(response, status, body) {
  response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function reportFields(request) {
  const maxBytes = 20_000;
  if (Number(request.headers['content-length']) > maxBytes) return;
  const chunks = [];
  let size = 0;
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    size += chunk.length;
    if (size > maxBytes) return;
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    if (!body || body.product_key !== 'doc-care') return;
    const description = typeof body.description === 'string' ? body.description.trim() : '';
    const expected = typeof body.expected_behavior === 'string' ? body.expected_behavior.trim() : '';
    if (body.reproduction_details != null && typeof body.reproduction_details !== 'string') return;
    const details = body.reproduction_details?.trim() || null;
    if (!description || description.length > 1500 || !expected || expected.length > 1000 || (details?.length ?? 0) > 1500) return;
    return [body.product_key, description, expected, details];
  } catch {
    return;
  }
}

async function intake(request, response) {
  if (request.method !== 'POST' || request.url !== '/reports') {
    return reply(response, 404, { error: 'Not found' });
  }
  const supplied = Buffer.from(request.headers.authorization ?? '');
  if (supplied.length !== token.length || !timingSafeEqual(supplied, token)) {
    return reply(response, 401, { error: 'Unauthorized' });
  }
  const key = request.headers['idempotency-key'];
  if (typeof key !== 'string' || !uuid.test(key) || request.headers['content-type'] !== 'application/json') {
    return reply(response, 400, { error: 'Invalid submission' });
  }
  const fields = await reportFields(request);
  if (!fields) return reply(response, 400, { error: 'Invalid submission' });
  const [product, description, expected, details] = fields;

  const inserted = await pool.query(
    `INSERT INTO public.reports (product_key, submission_key, description, expected_behavior, reproduction_details)
     VALUES ($1, $2, $3, $4, $5) ON CONFLICT (product_key, submission_key) DO NOTHING RETURNING id`,
    [product, key, description, expected, details],
  );
  if (inserted.rowCount) return reply(response, 201, { ok: true });

  const { rows: [existing] } = await pool.query(
    `SELECT 1 FROM public.reports WHERE product_key = $1 AND submission_key = $2
       AND description = $3 AND expected_behavior = $4 AND reproduction_details IS NOT DISTINCT FROM $5`,
    [product, key, description, expected, details],
  );
  return existing ? reply(response, 200, { ok: true }) : reply(response, 409, { error: 'Submission conflict' });
}

createServer({ requestTimeout: 10_000, headersTimeout: 5000 }, (request, response) => {
  intake(request, response).catch(() => {
    console.error('Report intake request failed.');
    if (!response.headersSent) reply(response, 503, { error: 'Report intake unavailable' });
  });
}).listen(Number(PORT), () => console.log(`Report intake listening on port ${PORT}`));
