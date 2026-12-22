import { catalogueUrl } from './content';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

type Submission = { name: string; email: string } & (
  | { kind: 'catalogue'; phone: string; role: string }
  | { kind: 'inquiry'; message: string }
);

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

const label = 'font: bold 11px/16px Arial,sans-serif;letter-spacing:1.8px;text-transform:uppercase;color:#825a2c';
const wrap = 'overflow-wrap:anywhere;word-break:break-word;word-wrap:break-word';

function row(title: string, value: string) {
  return `<tr>
    <td width="30%" valign="top" style="${label};padding:15px 0;border-bottom:1px solid #ddd6ca">${title}</td>
    <td style="font:16px/22px Arial,sans-serif;padding:12px 0 12px 8px;border-bottom:1px solid #ddd6ca;${wrap}">${value}</td>
  </tr>`;
}

export async function contactEmail(data: Submission) {
  const catalogue = data.kind === 'catalogue';
  const title = catalogue ? 'Catalogue request' : 'New project inquiry';
  const name = escapeHtml(data.name);
  const email = escapeHtml(data.email);
  const mailto = 'mailto:' + encodeURIComponent(data.email).replace('%40', '@');
  const logo = await readFile(path.join(process.cwd(), 'public/images/brand/tdl-white.png'), 'base64');
  const details = catalogue ? 'Phone: ' + data.phone + '\nRole: ' + data.role : 'Project message:\n' + data.message;
  const html = layout(title, `<div style="${label}">${catalogue ? 'Catalogue download' : 'Contact form'}</div>
    <h1 style="font:normal 36px/1.12 Georgia,serif;margin:10px 0 24px">${catalogue ? 'Catalogue <i style="color:#936633">request</i>' : 'New project <i style="color:#936633">inquiry</i>'}</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="table-layout:fixed;border-top:1px solid #ddd6ca;color:#252520">
      ${row('Name', name)}
      ${row('Email', `<a href="${mailto}" style="color:#735126">${email}</a>`)}
      ${catalogue ? row('Phone', `<a href="tel:${data.phone.replace(/[^+0-9]/g, '')}" style="color:#735126">${escapeHtml(data.phone)}</a>`) + row('Role', escapeHtml(data.role)) : ''}
    </table>
    ${catalogue ? '' : `<div style="margin-top:24px;padding:20px;background:#f4efe6;border-left:3px solid #bb9158;${wrap}">
      <div style="${label};margin-bottom:10px">Project message</div>
      <div style="font:16px/1.6 Arial,sans-serif">${escapeHtml(data.message).replace(/\r\n?|\n/g, '<br>')}</div>
    </div>`}
    <a href="${mailto}" style="display:inline-block;margin-top:26px;background:#22231f;color:white;text-decoration:none;padding:15px 24px;font:bold 14px Arial,sans-serif">Reply by email &nbsp; ↗</a>`);
  return {
    subject: 'TDL — ' + title,
    text: ['Name: ' + data.name, 'Email: ' + data.email, details].join('\n'),
    html,
    attachments: [{ filename: 'tdl.png', content_id: 'tdl-logo', content: logo }],
  };
}

function layout(title: string, content: string) {
  const date = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Addis_Ababa', day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  }).format(new Date());

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title></head>
<body style="margin:0;background:#eae7e0;color:#252520;font:16px Arial,sans-serif">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eae7e0;table-layout:fixed"><tr><td align="center" style="padding:24px 10px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;table-layout:fixed;background:#fffdf8;text-align:left">
  <tr><td style="background:#22231f;border-bottom:4px solid #bb9158;padding:24px 7%">
    <img src="cid:tdl-logo" alt="TDL — The Design Lab" width="156" style="display:block;height:auto;color:#fff">
  </td></tr>
  <tr><td style="padding:34px 7% 32px">
    ${content}
  </td></tr>
  <tr><td style="padding:18px 7%;background:#f4efe6;font:12px/1.7 Arial,sans-serif;color:#635e54">
    The Design Lab &nbsp; / &nbsp; Addis Ababa<br>${date} EAT
  </td></tr>
</table></td></tr></table></body></html>`;
  return html;
}

export async function thankYouEmail(data: Submission, logo: string) {
  const catalogue = data.kind === 'catalogue';
  const site = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '');
  const origin = URL.canParse(site) ? new URL(site) : null;
  const link = catalogue && origin?.protocol === 'https:' &&
    origin.hostname.includes('.') && !/(^|\.)(localhost|local|test|invalid|example|example\.(com|net|org)|\d+)\.?$/i.test(origin.hostname)
    ? new URL(catalogueUrl, origin.origin).href : '';
  const subject = catalogue ? 'Your TDL façade catalogue' : 'Thank you for contacting The Design Lab';
  // Keep links and arbitrary form content out of automated replies.
  const firstName = data.name.split(/\s+/)[0];
  const greeting = /^[\p{L}\p{M}’'-]{1,40}$/u.test(firstName) ? 'Hello ' + firstName + ',' : 'Hello,';
  const message = catalogue
    ? 'Thank you for requesting our façade catalogue on The Design Lab website. ' +
      (link ? 'You can download your copy below.' : 'Your PDF is attached.')
    : 'We received your project inquiry through The Design Lab website. Thank you for sharing your plans. Our team will review them and get back to you.';
  const invitation = catalogue
    ? 'If a design catches your eye, reply with the page number. We’d love to explore how it could work for your building.'
    : 'Have a sketch or a site photo to share? Just reply to this email and we’ll take a look.';
  const html = layout(subject, `
    <div style="${label}">${catalogue ? 'Façade systems' : 'Project inquiry'}</div>
    <h1 style="font:normal 36px/1.12 Georgia,serif;margin:12px 0 26px">${catalogue ? 'Your catalogue is' : 'Thank you for'} <i style="color:#936633">${catalogue ? 'ready.' : 'reaching out.'}</i></h1>
    <div style="font:16px/1.6 Arial,sans-serif;${wrap}">
      <p>${escapeHtml(greeting)}</p>
      <p>${message}</p>
      ${catalogue ? `<div style="background:#f4efe6;border-left:3px solid #bb9158;padding:16px 20px;margin:22px 0">
        <div style="${label}">${link ? 'PDF download' : 'PDF attachment'}</div>
        <div style="font:22px Georgia,serif;margin-top:6px">TDL Façade Catalogue</div>
        ${link ? `<a href="${escapeHtml(link)}" style="display:inline-block;margin-top:16px;padding:12px 20px;background:#24241f;color:#fff;text-decoration:none;font:bold 14px Arial,sans-serif">Download catalogue (PDF) →</a>` : ''}
      </div>` : ''}
      <p>${invitation}</p>
    </div>
    <div style="border-top:1px solid #ddd6ca;margin-top:26px;padding-top:20px;font:italic 21px/1.4 Georgia,serif">Warm regards,<br>The Design Lab team</div>`);
  const pdf = catalogue && !link ? [{
    filename: path.basename(catalogueUrl),
    content: await readFile(path.join(process.cwd(), 'public', catalogueUrl), 'base64'),
    content_type: 'application/pdf',
  }] : [];
  return {
    subject, html,
    text: [greeting, message, ...(link ? [link] : []), invitation, 'Warm regards,\nThe Design Lab team'].join('\n\n'),
    attachments: [{ filename: 'tdl.png', content_id: 'tdl-logo', content: logo }, ...pdf],
  };
}
