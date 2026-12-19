import { escapeHtml } from '@/lib/security/escapeHtml';

const SITE_URL = 'https://strovyn.com';
const LOGO_URL = 'https://strovyn.com/images/logo/strovyn-logo.png';
const BUSINESS_EMAIL = 'strovyn@gmail.com';
const BUSINESS_PHONE = '+61 406 646 061';
const BUSINESS_LOCATION = 'Adelaide, South Australia';
const BUSINESS_ABN = '50 847 246 528';
const FACEBOOK_URL = 'https://www.facebook.com/share/19n6ZBXcxs/?mibextid=wwXIfr';
const INSTAGRAM_URL = 'https://www.instagram.com/strovyn.official/';

export interface BrandedEmailPayload {
  subject: string;
  html: string;
  text: string;
}

function resolveAdminBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    process.env.URL?.trim() ||
    SITE_URL;
  try {
    return new URL(raw).origin;
  } catch {
    return SITE_URL;
  }
}

function buildAdminHref(path: string): string {
  return `${resolveAdminBaseUrl()}${path}`;
}

function renderKeyValueRows(rows: Array<[string, string]>): string {
  return rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:10px 14px;border-bottom:1px solid #EAE6DE;width:36%;font-family:'Space Mono',Courier,monospace;font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#67645F;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td style="padding:10px 14px;border-bottom:1px solid #EAE6DE;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:14px;line-height:1.5;color:#20211F;vertical-align:top;word-break:break-word;">
            ${escapeHtml(value)}
          </td>
        </tr>`
    )
    .join('');
}

function renderBrandedEmailLayout(opts: {
  preheader: string;
  eyebrow: string;
  heading: string;
  bodyHtml: string;
  ctaLabel?: string;
  ctaHref?: string;
  secondaryLinkHref?: string;
  securityNote?: string;
}): string {
  const safePreheader = escapeHtml(opts.preheader);
  const safeEyebrow = escapeHtml(opts.eyebrow);
  const safeHeading = escapeHtml(opts.heading);
  const safeCtaLabel = opts.ctaLabel ? escapeHtml(opts.ctaLabel) : '';
  const safeCtaHref = opts.ctaHref ? escapeHtml(opts.ctaHref) : '';
  const safeSecondaryHref = opts.secondaryLinkHref
    ? escapeHtml(opts.secondaryLinkHref)
    : '';
  const safeSecurityNote = opts.securityNote ? escapeHtml(opts.securityNote) : '';

  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <title>${safeHeading}</title>
</head>
<body style="margin:0;padding:0;background-color:#F5F3EF;color:#20211F;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#F5F3EF;">
    ${safePreheader}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F5F3EF;width:100%;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background-color:#FFFFFF;border:1px solid #E2DDD4;">
          <!-- Crimson Accent Rule -->
          <tr>
            <td style="height:4px;background-color:#CC0000;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Branded Header -->
          <tr>
            <td style="padding:28px 32px 22px 32px;border-bottom:1px solid #EAE6DE;background-color:#FFFFFF;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <a href="${SITE_URL}" style="text-decoration:none;color:#20211F;">
                      <img src="${LOGO_URL}" alt="STROVYN Painting Co." width="132" style="display:block;width:132px;max-width:100%;height:auto;border:0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:18px;font-weight:700;letter-spacing:0.14em;color:#20211F;" />
                    </a>
                  </td>
                  <td align="right" valign="middle" style="font-family:'Space Mono',Courier,monospace;font-size:10px;letter-spacing:0.16em;text-transform:uppercase;color:#67645F;">
                    ${BUSINESS_LOCATION}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Content Body -->
          <tr>
            <td style="padding:32px 32px 28px 32px;">
              <p style="margin:0 0 10px 0;font-family:'Space Mono',Courier,monospace;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#CC0000;">
                ${safeEyebrow}
              </p>
              <h1 style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:24px;line-height:1.25;font-weight:700;letter-spacing:-0.015em;color:#20211F;">
                ${safeHeading}
              </h1>
              ${opts.bodyHtml}
              ${
                safeCtaHref && safeCtaLabel
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 8px 0;">
                      <tr>
                        <td align="center" bgcolor="#CC0000" style="background-color:#CC0000;">
                          <a href="${safeCtaHref}" style="display:inline-block;padding:13px 24px;font-family:'Space Mono',Courier,monospace;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#FFFFFF;text-decoration:none;border:1px solid #CC0000;">
                            ${safeCtaLabel}
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
              ${
                safeSecondaryHref
                  ? `<p style="margin:14px 0 0 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:12px;line-height:1.5;color:#67645F;word-break:break-all;">
                      If the button does not open, copy and paste this link:<br />
                      <a href="${safeSecondaryHref}" style="color:#CC0000;text-decoration:underline;">${safeSecondaryHref}</a>
                    </p>`
                  : ''
              }
              ${
                safeSecurityNote
                  ? `<p style="margin:18px 0 0 0;padding-top:16px;border-top:1px solid #EAE6DE;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:12px;line-height:1.55;color:#67645F;">
                      ${safeSecurityNote}
                    </p>`
                  : ''
              }
            </td>
          </tr>
          <!-- Branded Footer -->
          <tr>
            <td style="padding:22px 32px;background-color:#FAF8F5;border-top:1px solid #EAE6DE;">
              <p style="margin:0 0 6px 0;font-family:'Space Mono',Courier,monospace;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#20211F;">
                STROVYN Painting Co. &middot; ABN ${BUSINESS_ABN}
              </p>
              <p style="margin:0 0 10px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:12px;line-height:1.55;color:#67645F;">
                ${BUSINESS_LOCATION} &middot;
                <a href="tel:${BUSINESS_PHONE.replace(/\s+/g, '')}" style="color:#20211F;text-decoration:none;">${BUSINESS_PHONE}</a> &middot;
                <a href="mailto:${BUSINESS_EMAIL}" style="color:#20211F;text-decoration:none;">${BUSINESS_EMAIL}</a>
              </p>
              <p style="margin:0;font-family:'Space Mono',Courier,monospace;font-size:10px;letter-spacing:0.12em;text-transform:uppercase;color:#67645F;">
                <a href="${SITE_URL}" style="color:#CC0000;text-decoration:none;">Website</a>
                &nbsp;&middot;&nbsp;
                <a href="${INSTAGRAM_URL}" style="color:#67645F;text-decoration:none;">Instagram</a>
                &nbsp;&middot;&nbsp;
                <a href="${FACEBOOK_URL}" style="color:#67645F;text-decoration:none;">Facebook</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ============================================================================
// 1. INTERNAL BUSINESS NOTIFICATIONS
// ============================================================================

export function buildQuoteNotificationEmail(input: {
  fullName: string;
  email: string;
  phone: string;
  projectLocation?: string;
  serviceRequired: string;
  propertyType?: string;
  preferredContact: string;
  description: string;
  hasAttachment: boolean;
}): BrandedEmailPayload {
  const location = input.projectLocation || 'Metro Adelaide, SA';
  const propertyType = input.propertyType || 'Not specified';
  const attachmentText = input.hasAttachment
    ? 'Uploaded securely (sign in to Admin Portal to view)'
    : 'None';
  const adminHref = buildAdminHref('/admin/quotes');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.6;color:#20211F;">
      A new quotation enquiry has been recorded via strovyn.com.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Client', input.fullName],
        ['Email', input.email],
        ['Phone', input.phone],
        ['Location', location],
        ['Service', input.serviceRequired],
        ['Property Type', propertyType],
        ['Preferred Contact', input.preferredContact],
        ['Attachment', attachmentText],
        ['Project Scope', input.description],
      ])}
    </table>`;

  return {
    subject: `New Quotation Request: ${input.fullName} (${input.serviceRequired})`,
    html: renderBrandedEmailLayout({
      preheader: `New quotation request from ${input.fullName} for ${input.serviceRequired}.`,
      eyebrow: 'Internal Notification · Quotations',
      heading: 'New Strovyn Quotation Request',
      bodyHtml,
      ctaLabel: 'Open Quote Requests',
      ctaHref: adminHref,
    }),
    text: [
      'NEW STROVYN QUOTATION REQUEST',
      `Client: ${input.fullName}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone}`,
      `Location: ${location}`,
      `Service: ${input.serviceRequired}`,
      `Property Type: ${propertyType}`,
      `Preferred Contact: ${input.preferredContact}`,
      `Attachment: ${attachmentText}`,
      `Scope: ${input.description}`,
      `Admin Portal: ${adminHref}`,
    ].join('\n'),
  };
}

export function buildApplicationNotificationEmail(input: {
  fullName: string;
  email: string;
  phone: string;
  position: string;
  yearsOfExperience?: string;
  portfolioUrl?: string;
  hasResume: boolean;
}): BrandedEmailPayload {
  const exp = input.yearsOfExperience || '1+';
  const portfolio = input.portfolioUrl || 'None provided';
  const resumeText = input.hasResume
    ? 'Uploaded securely (sign in to Admin Portal to view)'
    : 'None attached';
  const adminHref = buildAdminHref('/admin/applications');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.6;color:#20211F;">
      A candidate has submitted a recruitment application on strovyn.com.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Applicant', input.fullName],
        ['Position', input.position],
        ['Email', input.email],
        ['Phone', input.phone],
        ['Experience', exp],
        ['CV / Resume', resumeText],
        ['Portfolio', portfolio],
      ])}
    </table>`;

  return {
    subject: `New Candidate Application: ${input.fullName} (${input.position})`,
    html: renderBrandedEmailLayout({
      preheader: `New candidate application from ${input.fullName} for ${input.position}.`,
      eyebrow: 'Internal Notification · Careers',
      heading: 'New Candidate Application',
      bodyHtml,
      ctaLabel: 'Open Job Applications',
      ctaHref: adminHref,
    }),
    text: [
      'NEW STROVYN CANDIDATE APPLICATION',
      `Applicant: ${input.fullName}`,
      `Position: ${input.position}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone}`,
      `Experience: ${exp}`,
      `CV / Resume: ${resumeText}`,
      `Portfolio: ${portfolio}`,
      `Admin Portal: ${adminHref}`,
    ].join('\n'),
  };
}

export function buildContactEnquiryNotificationEmail(input: {
  customerName: string;
  projectReference?: string;
  rating: number;
  message: string;
}): BrandedEmailPayload {
  const projectRef = input.projectReference || 'Unspecified';
  const adminHref = buildAdminHref('/admin/feedback');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.6;color:#20211F;">
      A new client feedback submission has been recorded for editorial review.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Client', input.customerName],
        ['Rating', `${input.rating} / 5`],
        ['Project Reference', projectRef],
        ['Message', input.message],
      ])}
    </table>`;

  return {
    subject: `New Client Evaluation (${input.rating}/5): ${input.customerName}`,
    html: renderBrandedEmailLayout({
      preheader: `Client feedback (${input.rating}/5) received from ${input.customerName}.`,
      eyebrow: 'Internal Notification · Feedback',
      heading: 'New Client Evaluation',
      bodyHtml,
      ctaLabel: 'Review Client Feedback',
      ctaHref: adminHref,
    }),
    text: [
      'NEW STROVYN CLIENT EVALUATION',
      `Client: ${input.customerName}`,
      `Rating: ${input.rating}/5`,
      `Project Reference: ${projectRef}`,
      `Message: ${input.message}`,
      `Admin Portal: ${adminHref}`,
    ].join('\n'),
  };
}

export function buildInsuranceNotificationEmail(input: {
  referenceCode: string;
  enquiryKind: 'information_request' | 'incident_report';
  subCategoryLabel: string;
  isUrgent: boolean;
  attachmentCount: number;
}): BrandedEmailPayload {
  const kindLabel =
    input.enquiryKind === 'incident_report'
      ? 'Incident / Property Notice'
      : 'Insurance Information Request';
  const adminHref = buildAdminHref('/admin/insurance');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.6;color:#20211F;">
      A new insurance enquiry has been securely logged. No customer PII or attachment URLs are included in this alert.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Reference Code', input.referenceCode],
        ['Enquiry Type', kindLabel],
        ['Category', input.subCategoryLabel],
        ['Urgent Flag', input.isUrgent ? 'Yes' : 'No'],
        ['Attachments', `${input.attachmentCount} file(s) stored privately`],
      ])}
    </table>`;

  return {
    subject: `${input.isUrgent ? '[URGENT] ' : ''}Insurance Enquiry ${input.referenceCode}`,
    html: renderBrandedEmailLayout({
      preheader: `Zero-PII alert for insurance enquiry ${input.referenceCode}.`,
      eyebrow: 'Internal Notification · Compliance',
      heading: 'New Insurance Enquiry Logged',
      bodyHtml,
      ctaLabel: 'Open Insurance Portal',
      ctaHref: adminHref,
    }),
    text: [
      'NEW INSURANCE ENQUIRY LOGGED (ZERO-PII ALERT)',
      `Reference Code: ${input.referenceCode}`,
      `Enquiry Type: ${kindLabel}`,
      `Category: ${input.subCategoryLabel}`,
      `Urgent: ${input.isUrgent ? 'Yes' : 'No'}`,
      `Attachments: ${input.attachmentCount} private file(s)`,
      `Admin Portal: ${adminHref}`,
    ].join('\n'),
  };
}

// ============================================================================
// 2. CUSTOMER-FACING EMAIL TEMPLATES
// ============================================================================

export function buildCustomerQuoteReceivedEmail(input: {
  recipientName: string;
  referenceId?: string;
  serviceRequired?: string;
  projectLocation?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const rows: Array<[string, string]> = [];
  if (input.referenceId) rows.push(['Reference', input.referenceId]);
  if (input.serviceRequired) rows.push(['Service', input.serviceRequired]);
  if (input.projectLocation) rows.push(['Location', input.projectLocation]);

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Thank you for contacting Strovyn Painting Co. We have received your quotation request and our team will review your project details.
    </p>
    ${
      rows.length > 0
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
            ${renderKeyValueRows(rows)}
          </table>`
        : ''
    }`;

  return {
    subject: 'We received your quotation request — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Thank you for contacting Strovyn Painting Co. Your quotation request is confirmed.',
      eyebrow: 'Quotation Confirmation',
      heading: 'Quotation Request Received',
      bodyHtml,
      ctaLabel: 'Explore Colour Studio',
      ctaHref: `${SITE_URL}/visualiser`,
      securityNote: `This confirmation acknowledges receipt and does not constitute a quotation or binding offer. Need to add project details? Reply directly to this email or call ${BUSINESS_PHONE}.`,
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      'Thank you for contacting Strovyn Painting Co. We have received your quotation request and our team will review your project details.',
      'This confirmation acknowledges receipt and does not constitute a quotation or binding offer.',
      ...(input.referenceId ? [`Reference: ${input.referenceId}`] : []),
      ...(input.serviceRequired ? [`Service: ${input.serviceRequired}`] : []),
      ...(input.projectLocation ? [`Location: ${input.projectLocation}`] : []),
      '',
      `Website: ${SITE_URL}`,
      `Phone: ${BUSINESS_PHONE}`,
    ].join('\n'),
  };
}

export function buildCustomerContactConfirmationEmail(input: {
  recipientName: string;
  referenceId?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Thank you for reaching out to Strovyn Painting Co. Your enquiry has been logged and a member of our Adelaide team will follow up with you.
    </p>
    ${
      input.referenceId
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
            ${renderKeyValueRows([['Reference', input.referenceId]])}
          </table>`
        : ''
    }`;

  return {
    subject: 'We received your enquiry — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Your enquiry to Strovyn Painting Co. has been received.',
      eyebrow: 'Enquiry Confirmation',
      heading: 'Enquiry Received',
      bodyHtml,
      ctaLabel: 'View Our Services',
      ctaHref: `${SITE_URL}/services`,
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      'Thank you for reaching out to Strovyn Painting Co. Your enquiry has been logged and our Adelaide team will follow up with you.',
      ...(input.referenceId ? [`Reference: ${input.referenceId}`] : []),
      `Website: ${SITE_URL}`,
    ].join('\n'),
  };
}

export function buildCustomerInsuranceConfirmationEmail(input: {
  recipientName: string;
  referenceCode: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Your insurance enquiry has been securely recorded. Please keep the reference code below for any follow-up correspondence.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows([['Reference Code', input.referenceCode]])}
    </table>`;

  return {
    subject: `Insurance Enquiry Confirmation (${input.referenceCode}) — Strovyn Painting Co.`,
    html: renderBrandedEmailLayout({
      preheader: `Confirmation for insurance enquiry ${input.referenceCode}.`,
      eyebrow: 'Compliance Confirmation',
      heading: 'Insurance Enquiry Recorded',
      bodyHtml,
      ctaLabel: 'Visit Strovyn',
      ctaHref: SITE_URL,
      securityNote: 'For privacy, submitted details and attachments are stored securely and omitted from this confirmation.',
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      `Your insurance enquiry has been securely recorded. Reference Code: ${input.referenceCode}.`,
      `Website: ${SITE_URL}`,
    ].join('\n'),
  };
}

export function buildCustomerFeedbackAckEmail(input: {
  recipientName: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Thank you for sharing your feedback with Strovyn Painting Co. All client reviews are reviewed by management prior to any publication.
    </p>`;

  return {
    subject: 'Thank you for your feedback — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Thank you for submitting client feedback to Strovyn Painting Co.',
      eyebrow: 'Feedback Acknowledgement',
      heading: 'Feedback Received',
      bodyHtml,
      ctaLabel: 'Return to Website',
      ctaHref: SITE_URL,
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      'Thank you for sharing your feedback with Strovyn Painting Co. All client reviews are reviewed by management prior to publication.',
      `Website: ${SITE_URL}`,
    ].join('\n'),
  };
}

export function buildCustomerApplicationConfirmationEmail(input: {
  recipientName: string;
  position?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Thank you for applying to join Strovyn Painting Co. We have received your application and will review your details carefully.
    </p>
    ${
      input.position
        ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
            ${renderKeyValueRows([['Position', input.position]])}
          </table>`
        : ''
    }`;

  return {
    subject: 'Application received — Strovyn Painting Co. Careers',
    html: renderBrandedEmailLayout({
      preheader: 'Your application to Strovyn Painting Co. has been received.',
      eyebrow: 'Careers Confirmation',
      heading: 'Application Received',
      bodyHtml,
      ctaLabel: 'View Careers',
      ctaHref: `${SITE_URL}/careers`,
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      'Thank you for applying to join Strovyn Painting Co. We have received your application and will review your details carefully.',
      ...(input.position ? [`Position: ${input.position}`] : []),
      `Website: ${SITE_URL}`,
    ].join('\n'),
  };
}

export function buildCustomerStatusUpdateEmail(input: {
  recipientName: string;
  referenceId: string;
  newStatus: string;
  note?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const rows: Array<[string, string]> = [
    ['Reference', input.referenceId],
    ['Updated Status', input.newStatus],
  ];
  if (input.note) rows.push(['Note', input.note]);

  const bodyHtml = `
    <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      Hello ${safeName},
    </p>
    <p style="margin:0 0 18px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
      There is an update regarding your enquiry with Strovyn Painting Co.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;margin:0 0 18px 0;">
      ${renderKeyValueRows(rows)}
    </table>`;

  return {
    subject: `Enquiry Update (${input.referenceId}) — Strovyn Painting Co.`,
    html: renderBrandedEmailLayout({
      preheader: `Status update for reference ${input.referenceId}: ${input.newStatus}.`,
      eyebrow: 'Enquiry Status Update',
      heading: 'Status Update',
      bodyHtml,
      ctaLabel: 'Contact Strovyn',
      ctaHref: `${SITE_URL}/contact`,
    }),
    text: [
      `Hello ${input.recipientName},`,
      '',
      `Status update for reference ${input.referenceId}: ${input.newStatus}.`,
      ...(input.note ? [`Note: ${input.note}`] : []),
      `Website: ${SITE_URL}`,
    ].join('\n'),
  };
}

/**
 * Backward-compatible wrapper used by existing submission routes.
 */
export function buildCustomerAcknowledgmentEmail(input: {
  recipientName: string;
  submissionType: 'quote' | 'application' | 'feedback' | 'contact';
}): BrandedEmailPayload {
  switch (input.submissionType) {
    case 'quote':
      return buildCustomerQuoteReceivedEmail({ recipientName: input.recipientName });
    case 'application':
      return buildCustomerApplicationConfirmationEmail({ recipientName: input.recipientName });
    case 'feedback':
      return buildCustomerFeedbackAckEmail({ recipientName: input.recipientName });
    case 'contact':
      return buildCustomerContactConfirmationEmail({ recipientName: input.recipientName });
  }
}

// ============================================================================
// 3. SUPABASE STAFF AUTHENTICATION TEMPLATES (GoTrue / Custom SMTP)
// ============================================================================

export function buildSupabaseAuthTemplates() {
  return {
    invite: {
      subject: 'You have been invited to the Strovyn Staff Portal',
      html: renderBrandedEmailLayout({
        preheader: 'Accept your invitation to activate your Strovyn Painting Co. staff account.',
        eyebrow: 'Staff Portal · Invitation',
        heading: 'Activate Your Staff Account',
        bodyHtml: `
          <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            You have been invited to join the Strovyn Painting Co. Staff &amp; CMS Portal.
          </p>
          <p style="margin:0 0 8px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            Select the button below to verify your email address and set your password.
          </p>`,
        ctaLabel: 'Accept Invitation',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        securityNote:
          'This invitation link expires automatically and can only be used once. If you did not expect this invitation, you may safely ignore this email.',
      }),
    },
    confirmation: {
      subject: 'Confirm your Strovyn Staff Portal account',
      html: renderBrandedEmailLayout({
        preheader: 'Confirm your email address to activate your Strovyn Staff Portal account.',
        eyebrow: 'Staff Portal · Account Activation',
        heading: 'Confirm Your Account',
        bodyHtml: `
          <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            Please confirm your email address to complete activation of your Strovyn Painting Co. Staff Portal account.
          </p>`,
        ctaLabel: 'Confirm Account',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        securityNote:
          'For your security, this verification link is single-use and time-limited. If you did not request this activation, ignore this email.',
      }),
    },
    recovery: {
      subject: 'Reset your Strovyn Staff Portal password',
      html: renderBrandedEmailLayout({
        preheader: 'Use this secure link to reset your Strovyn Staff Portal password.',
        eyebrow: 'Staff Portal · Password Recovery',
        heading: 'Reset Your Password',
        bodyHtml: `
          <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            We received a request to reset the password for your Strovyn Painting Co. Staff Portal account.
          </p>
          <p style="margin:0 0 8px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            Select the button below to choose a new password.
          </p>`,
        ctaLabel: 'Reset Password',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        securityNote:
          'This password reset link expires automatically and can only be used once. If you did not request a password reset, no changes have been made to your account.',
      }),
    },
    email_change: {
      subject: 'Confirm your new email address — Strovyn Staff Portal',
      html: renderBrandedEmailLayout({
        preheader: 'Confirm your updated email address for the Strovyn Staff Portal.',
        eyebrow: 'Staff Portal · Email Update',
        heading: 'Confirm Email Change',
        bodyHtml: `
          <p style="margin:0 0 16px 0;font-family:'Plus Jakarta Sans',Arial,sans-serif;font-size:15px;line-height:1.65;color:#20211F;">
            Please confirm updating your Strovyn Painting Co. Staff Portal email address from {{ .Email }} to {{ .NewEmail }}.
          </p>`,
        ctaLabel: 'Confirm Email Change',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        securityNote:
          'If you did not request this email address change, please contact an administrator immediately.',
      }),
    },
  };
}
