import {
  buildCustomerQuoteReceivedEmail,
  buildCustomerContactConfirmationEmail,
  buildCustomerApplicationConfirmationEmail,
  buildQuoteNotificationEmail,
  buildSupabaseAuthTemplates,
} from '../src/lib/resend/templates';

const TARGET_RECIPIENT = 'nayefsiddique42@gmail.com';

async function sendOne(
  apiKey: string,
  from: string,
  label: string,
  payload: { subject: string; html: string; text: string }
) {
  const qaSubject = `[VISUAL QA] ${payload.subject}`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [TARGET_RECIPIENT],
      reply_to: 'strovyn@gmail.com',
      subject: qaSubject,
      html: payload.html,
      text: payload.text,
    }),
  });

  const data = (await res.json()) as { id?: string; message?: string; name?: string };
  return {
    template: label,
    subject: qaSubject,
    httpStatus: res.status,
    delivered: res.ok && Boolean(data.id),
    messageId: data.id ?? null,
    error: res.ok ? null : data.message || data.name || 'Resend API error',
  };
}

async function main() {
  const apiKey = (process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.RESEND_FROM_EMAIL || 'STROVYN <noreply@strovyn.com>').trim();

  if (!apiKey) {
    console.error('RESEND_API_KEY is required in environment.');
    process.exit(1);
  }

  const authTemplates = buildSupabaseAuthTemplates();

  const batch: Array<{ label: string; payload: { subject: string; html: string; text: string } }> = [
    {
      label: '1. Customer Quotation Confirmation',
      payload: buildCustomerQuoteReceivedEmail({
        recipientName: 'Nayef Siddique',
        referenceId: 'qa-preview-quote-001',
        serviceRequired: 'Interior Residential Painting',
        projectLocation: 'Norwood, SA',
      }),
    },
    {
      label: '2. General Contact Acknowledgement',
      payload: buildCustomerContactConfirmationEmail({
        recipientName: 'Nayef Siddique',
        referenceId: 'qa-preview-contact-002',
      }),
    },
    {
      label: '3. Career Application Confirmation',
      payload: buildCustomerApplicationConfirmationEmail({
        recipientName: 'Nayef Siddique',
        position: 'Senior Architectural Painter (Visual QA)',
        referenceId: 'qa-preview-app-003',
      }),
    },
    {
      label: '4. Internal Quotation Notification',
      payload: buildQuoteNotificationEmail({
        fullName: 'Visual QA Synthetic Client',
        email: 'nayefsiddique42@gmail.com',
        phone: '0406 646 061',
        suburb: 'Norwood, SA',
        serviceRequired: 'Interior Residential Painting',
        preferredContact: 'email',
        message: 'Visual QA test submission for mobile & desktop dark-mode inspection.',
      }),
    },
    {
      label: '5. Staff Invitation Template Preview',
      payload: {
        subject: authTemplates.invite.subject,
        html: authTemplates.invite.html.replaceAll(
          '{{ .ConfirmationURL }}',
          'https://strovyn.com/admin/activate?token=visual-qa-preview-only'
        ),
        text: authTemplates.invite.text.replaceAll(
          '{{ .ConfirmationURL }}',
          'https://strovyn.com/admin/activate?token=visual-qa-preview-only'
        ),
      },
    },
    {
      label: '6. Password Recovery Template Preview',
      payload: {
        subject: authTemplates.recovery.subject,
        html: authTemplates.recovery.html.replaceAll(
          '{{ .ConfirmationURL }}',
          'https://strovyn.com/admin/activate?type=recovery&token=visual-qa-preview-only'
        ),
        text: authTemplates.recovery.text.replaceAll(
          '{{ .ConfirmationURL }}',
          'https://strovyn.com/admin/activate?type=recovery&token=visual-qa-preview-only'
        ),
      },
    },
  ];

  const results = [];
  for (const item of batch) {
    const result = await sendOne(apiKey, from, item.label, item.payload);
    results.push(result);
    await new Promise((r) => setTimeout(r, 650));
  }

  console.log(JSON.stringify({ recipient: TARGET_RECIPIENT, results }, null, 2));

  if (results.some((r) => !r.delivered)) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : 'Unexpected failure');
  process.exit(1);
});
