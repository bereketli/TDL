import nodemailer from 'nodemailer';
import { contactEmail, thankYouEmail } from '../../../lib/contact-email';

// Limit sends per server instance, including requests with invented addresses.
const attempts: { time: number; target: string }[] = [];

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
  const password = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, '');
  if (!to || (!password && (!key || !from))) return fail(503);
  const now = Date.now();
  while (attempts.length && attempts[0].time <= now - 60000) attempts.shift();
  const target = submission.kind + ':' + email.toLowerCase()
    .replace(/^([^@]+)@(?:googlemail|gmail)\.com$/, (_, user: string) =>
      user.split('+')[0].replaceAll('.', '') + '@gmail.com');
  if (attempts.length >= 20 || attempts.filter(a => a.target === target).length >= 2) return fail(429);
  attempts.push({ time: now, target });

  const gmail = password && nodemailer.createTransport({
    service: 'gmail',
    auth: { user: to, pass: password },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 30000,
  });

  type Mail = Awaited<ReturnType<typeof contactEmail | typeof thankYouEmail>>;
  async function send(recipient: string, replyTo: string, mail: Mail) {
    if (gmail) {
      await gmail.sendMail({
        from: { name: 'The Design Lab', address: to! },
        to: { name: '', address: recipient },
        replyTo,
        ...mail,
        attachments: mail.attachments.map(file => ({
          filename: file.filename,
          content: Buffer.from(file.content, 'base64'),
          cid: 'content_id' in file ? file.content_id : undefined,
        })),
      });
      return;
    }
    const sender = from!.includes('<') ? from : 'The Design Lab <' + from + '>';
    const payload = { from: sender, to: [recipient], reply_to: replyTo, ...mail };
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(12000),
      body: JSON.stringify(payload),
    });
    if (!response.ok || !(await response.json()).id) throw new Error(String(response.status));
  }

  let logo: string;
  try {
    const notification = await contactEmail(submission);
    logo = notification.attachments[0].content;
    await send(to, email, notification);
  } catch (error) {
    console.error('Team notification failed', deliveryCode(error));
    return fail(502);
  }

  // A failed receipt must not cause a duplicate inquiry or block the browser download.
  try {
    const receipt = await thankYouEmail(submission, logo);
    await send(email, to, receipt);
    return Response.json({ ok: true, confirmationSent: true });
  } catch (error) {
    console.error('Customer confirmation failed', submission.kind, deliveryCode(error));
    return Response.json({ ok: true, confirmationSent: false });
  }
}

function deliveryCode(error: unknown) {
  if (error instanceof Error && 'code' in error) return error.code;
  return error instanceof Error && /^\d{3}$/.test(error.message) ? error.message : 'unknown';
}
