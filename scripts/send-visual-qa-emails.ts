import {
  buildCustomerQuoteReceivedEmail,
  buildCustomerContactConfirmationEmail,
  buildCustomerApplicationConfirmationEmail,
  buildCustomerFeedbackAckEmail,
  buildQuoteNotificationEmail,
  buildApplicationNotificationEmail,
  buildSupabaseAuthTemplates,
} from '../src/lib/resend/templates';

const TARGET_RECIPIENT = 'nayefsiddique42@gmail.com';
const DEFAULT_FROM = 'STROVYN Painting Co. <noreply@strovyn.com>';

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
  const apiKey = (process.env.RESEND_VISUAL_QA_KEY || process.env.RESEND_API_KEY || '').trim();
  const from = (process.env.RESEND_FROM_EMAIL || DEFAULT_FROM).trim();

  if (!apiKey) {
    console.error('RESEND_VISUAL_QA_KEY (or RESEND_API_KEY) is required in environment.');
    process.exit(1);
  }

  const authTemplates = buildSupabaseAuthTemplates();
  const inviteUrl = 'https://strovyn.com/admin/activate?token=visual-qa-preview-only';
  const recoveryUrl = 'https://strovyn.com/admin/activate?type=recovery&token=visual-qa-preview-only';

  const batch: Array<{ label: string; payload: { subject: string; html: string; text: string } }> = [
    {
      label: '1. Quotation Request Confirmation',
      payload: buildCustomerQuoteReceivedEmail({
        recipientName: 'Nayef Siddique',
        referenceId: 'qa-preview-quote-001',
        serviceRequired: 'Interior Residential Painting',
        projectLocation: 'Norwood, SA',
      }),
    },
    {
      label: '2. General Enquiry Acknowledgement',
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
      }),
    },
    {
      label: '4. Customer Feedback Acknowledgement',
      payload: buildCustomerFeedbackAckEmail({
        recipientName: 'Nayef Siddique',
      }),
    },
    {
      label: '5. Internal Quotation Notification',
      payload: buildQuoteNotificationEmail({
        fullName: 'Visual QA Synthetic Client',
        email: 'nayefsiddique42@gmail.com',
        phone: '0406 646 061',
        projectLocation: 'Norwood, SA',
        serviceRequired: 'Interior Residential Painting',
        preferredContact: 'email',
        description: 'Visual QA test submission for mobile & desktop dark-mode inspection.',
        hasAttachment: false,
      }),
    },
    {
      label: '6. Internal Recruitment Notification',
      payload: buildApplicationNotificationEmail({
        fullName: 'Visual QA Synthetic Applicant',
        email: 'nayefsiddique42@gmail.com',
        phone: '0406 646 061',
        position: 'Senior Architectural Painter',
        yearsOfExperience: '8 years',
        hasResume: true,
      }),
    },
    {
      label: '7. Staff Invitation Preview',
      payload: {
        subject: authTemplates.invite.subject,
        html: authTemplates.invite.html.replaceAll('{{ .ConfirmationURL }}', inviteUrl),
        text: `You have been invited to Strovyn Staff Portal.\n\nAccept your invitation: ${inviteUrl}\n\nThis link expires automatically and can only be used once.`,
      },
    },
    {
      label: '8. Password Recovery Preview',
      payload: {
        subject: authTemplates.recovery.subject,
        html: authTemplates.recovery.html.replaceAll('{{ .ConfirmationURL }}', recoveryUrl),
        text: `Reset your Strovyn Staff Portal password.\n\nReset password: ${recoveryUrl}\n\nThis link expires automatically and can only be used once.`,
      },
    },
  ];

  const results = [];
  for (const item of batch) {
    const result = await sendOne(apiKey, from, item.label, item.payload);
    results.push(result);
    await new Promise((r) => setTimeout(r, 650));
  }

  console.log(JSON.stringify({ recipient: TARGET_RECIPIENT, from, results }, null, 2));

  if (results.some((r) => !r.delivered)) {
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : 'Unexpected failure');
  process.exit(1);
});
