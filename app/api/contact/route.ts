import { contactEmail } from '../../../lib/contact-email';

// Limit sends per server instance, including requests with invented addresses.
const attempts: number[] = [];

export async function POST(request: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail(415);
  if (Number(request.headers.get('content-length')) > 32000) return fail(413);
  const data = await request.json().catch(() => null);
  if (!data || typeof data !== 'object') return fail(400);
  const field = (key: string) => typeof data[key] === 'string' ? data[key].trim() : '';
  const name = field('name');
  const email = field('email');
  if (!name || name.length > 150 || /[\r\n]/.test(name) ||
      email.length > 254 || !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return fail(400);

  let submission: Parameters<typeof contactEmail>[0];
  if (data.kind === 'catalogue') {
    const phone = field('phone');
    const role = field('role');
    if (phone.length > 40 || !/^[+ ().0-9-]+$/.test(phone) ||
        !/^\d{7,15}$/.test(phone.replace(/\D/g, '')) ||
        !['Architect', 'Designer', 'Client', 'Design enthusiast'].includes(role)) return fail(400);
    submission = { kind: 'catalogue', name, email, phone, role };
  } else if (data.kind === 'inquiry') {
    const message = field('message');
    if (!message || message.length > 5000) return fail(400);
    submission = { kind: 'inquiry', name, email, message };
  } else return fail(400);

  const { RESEND_API_KEY: key, CONTACT_FROM_EMAIL: from, CONTACT_TO_EMAIL: to } = process.env;
  if (!key || !from || !to) return fail(503);
  const now = Date.now();
  while (attempts.length && attempts[0] <= now - 60000) attempts.shift();
  if (attempts.length >= 20) return fail(429);
  attempts.push(now);

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify({
        from, to: [to], reply_to: email, ...await contactEmail(submission),
      }),
    });
    if (response.ok && (await response.json()).id) return Response.json({ ok: true });
    console.error('Resend rejected contact request', response.status);
  } catch {
    console.error('Resend request failed');
  }
  return fail(502);
}
