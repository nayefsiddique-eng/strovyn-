import { escapeHtml } from '@/lib/security/escapeHtml';

const SITE_URL = 'https://strovyn.com';
const LOGO_URL =
  'https://qktgxxbmdvmpyipltamo.supabase.co/storage/v1/object/public/project-photos/brand/strovyn-logo-header.png';
const BUSINESS_EMAIL = 'strovyn@gmail.com';
const BUSINESS_PHONE = '+61 406 646 061';
const BUSINESS_LOCATION = 'Adelaide, South Australia';
const BUSINESS_ABN = '50 847 246 528';
const FACEBOOK_URL = 'https://www.facebook.com/share/19n6ZBXcxs/?mibextid=wwXIfr';
const INSTAGRAM_URL = 'https://www.instagram.com/strovyn.official/';

const SANS_FONT =
  "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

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

function resolveServiceCta(
  serviceRequired?: string
): { label: string; href: string } | null {
  if (!serviceRequired) return null;
  const s = serviceRequired.toLowerCase();
  if (s.includes('interior')) {
    return {
      label: 'Explore Interior Painting',
      href: `${SITE_URL}/services/interior-architectural-painting`,
    };
  }
  if (s.includes('exterior')) {
    return {
      label: 'Explore Exterior Painting',
      href: `${SITE_URL}/services/exterior-facade-restoration`,
    };
  }
  if (s.includes('heritage') || s.includes('historic')) {
    return {
      label: 'Explore Heritage Conservation',
      href: `${SITE_URL}/services/historic-heritage-conservation`,
    };
  }
  if (s.includes('commercial') || s.includes('hospitality')) {
    return {
      label: 'Explore Commercial Finishes',
      href: `${SITE_URL}/services/commercial-hospitality-finishes`,
    };
  }
  if (s.includes('colour') || s.includes('color') || s.includes('visualis')) {
    return {
      label: 'Open Colour Studio',
      href: `${SITE_URL}/visualiser`,
    };
  }
  return null;
}

function renderKeyValueRows(rows: Array<[string, string]>): string {
  return rows
    .map(
      ([label, value], idx) => `
        <tr>
          <td class="email-label ${idx < rows.length - 1 ? 'email-cell-border' : ''}" style="padding:11px 16px;${
            idx < rows.length - 1 ? 'border-bottom:1px solid #E6E1D8;' : ''
          }width:34%;font-family:${SANS_FONT};font-size:12px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;color:#6B6560;vertical-align:top;">
            ${escapeHtml(label)}
          </td>
          <td class="email-text ${idx < rows.length - 1 ? 'email-cell-border' : ''}" style="padding:11px 16px;${
            idx < rows.length - 1 ? 'border-bottom:1px solid #E6E1D8;' : ''
          }font-family:${SANS_FONT};font-size:14px;line-height:1.55;color:#201D1D;vertical-align:top;word-break:break-word;">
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
  footnote?: string;
}): string {
  const safePreheader = escapeHtml(opts.preheader);
  const safeEyebrow = escapeHtml(opts.eyebrow);
  const safeHeading = escapeHtml(opts.heading);
  const safeCtaLabel = opts.ctaLabel ? escapeHtml(opts.ctaLabel) : '';
  const safeCtaHref = opts.ctaHref ? escapeHtml(opts.ctaHref) : '';
  const safeSecondaryHref = opts.secondaryLinkHref
    ? escapeHtml(opts.secondaryLinkHref)
    : '';
  const safeFootnote = opts.footnote ? escapeHtml(opts.footnote) : '';

  const darkCompatibleBody = opts.bodyHtml
    .replace(
      /<p style="margin:([^"]*?)color:#201D1D;/g,
      '<p class="email-text" style="margin:$1color:#201D1D;'
    )
    .replace(
      /<p style="margin:([^"]*?)color:#6B6560;/g,
      '<p class="email-muted" style="margin:$1color:#6B6560;'
    )
    .replace(
      /<strong style="color:#201D1D;">/g,
      '<strong class="email-text" style="color:#201D1D;">'
    )
    .replace(
      /style="border:1px solid #EAE6DE;background-color:#FAF8F5;/g,
      'class="email-summary" style="border:1px solid #E6E1D8;background-color:#F4F1EA;'
    );

  return `<!DOCTYPE html>
<html lang="en-AU" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>${safeHeading}</title>
  <style>
    :root {
      color-scheme: light dark;
      supported-color-schemes: light dark;
    }
    @media only screen and (max-width: 620px) {
      .email-outer-pad { padding: 16px 10px !important; }
      .email-header-pad { padding: 20px 20px 18px 20px !important; }
      .email-pad { padding: 26px 20px 24px 20px !important; }
      .email-footer-pad { padding: 20px !important; }
      .email-loc { display: none !important; }
    }
    @media (prefers-color-scheme: dark) {
      body, .email-bg { background-color: #141212 !important; color: #F2EFEA !important; }
      .email-card { background-color: #1D1A1A !important; border-color: #302B2B !important; }
      .email-header { background-color: #161414 !important; border-bottom-color: #961E32 !important; }
      .email-summary { background-color: #262222 !important; border-color: #383232 !important; }
      .email-cell-border { border-bottom-color: #363030 !important; }
      .email-footer { background-color: #171414 !important; border-top-color: #302B2B !important; }
      .email-heading, .email-text { color: #F2EFEA !important; }
      .email-muted, .email-label { color: #B5AFA6 !important; }
      .email-eyebrow { color: #E26A7D !important; }
      .email-link { color: #E26A7D !important; }
      .email-btn-td { background-color: #A82238 !important; }
      .email-btn-a { background-color: #A82238 !important; border-color: #A82238 !important; color: #FFFFFF !important; }
      .email-footnote { border-top-color: #302B2B !important; color: #B5AFA6 !important; }
    }
    [data-ogsc] .email-bg { background-color: #141212 !important; }
    [data-ogsb] .email-card { background-color: #1D1A1A !important; border-color: #302B2B !important; }
    [data-ogsb] .email-header { background-color: #161414 !important; }
    [data-ogsb] .email-summary { background-color: #262222 !important; border-color: #383232 !important; }
    [data-ogsb] .email-footer { background-color: #171414 !important; border-top-color: #302B2B !important; }
    [data-ogsc] .email-heading, [data-ogsc] .email-text { color: #F2EFEA !important; }
    [data-ogsc] .email-muted, [data-ogsc] .email-label { color: #B5AFA6 !important; }
    [data-ogsc] .email-eyebrow, [data-ogsc] .email-link { color: #E26A7D !important; }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background-color:#EDE9E2;color:#201D1D;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;font-size:1px;line-height:1px;color:#EDE9E2;">
    ${safePreheader}
  </div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="email-bg" bgcolor="#EDE9E2" style="background-color:#EDE9E2;width:100%;">
    <tr>
      <td align="center" class="email-outer-pad" style="padding:32px 16px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="email-card" bgcolor="#FAF8F5" style="width:100%;max-width:600px;background-color:#FAF8F5;border:1px solid #DFD9CE;">
          <!-- Dark-Mode-Safe Charcoal Header with Ivory Wordmark -->
          <tr>
            <td class="email-header email-header-pad" bgcolor="#201D1D" style="padding:24px 36px 22px 36px;background-color:#201D1D;background-image:linear-gradient(#201D1D,#201D1D);border-bottom:3px solid #961E32;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle">
                    <a href="${SITE_URL}" style="text-decoration:none;color:#F6F4F0;display:inline-block;">
                      <img src="${LOGO_URL}" alt="STROVYN — A New Standard In Innovation" width="144" style="display:block;width:144px;max-width:100%;height:auto;border:0;font-family:${SANS_FONT};font-size:18px;font-weight:700;letter-spacing:0.04em;color:#F6F4F0;" />
                    </a>
                  </td>
                  <td align="right" valign="middle" class="email-loc" style="font-family:${SANS_FONT};font-size:11px;font-weight:500;letter-spacing:0.03em;color:#C9C3B9;">
                    ${BUSINESS_LOCATION}
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Main Content -->
          <tr>
            <td class="email-pad" style="padding:34px 36px 30px 36px;">
              <p class="email-eyebrow" style="margin:0 0 8px 0;font-family:${SANS_FONT};font-size:11px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#961E32;">
                ${safeEyebrow}
              </p>
              <h1 class="email-heading" style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:25px;line-height:1.25;font-weight:700;letter-spacing:-0.015em;color:#201D1D;">
                ${safeHeading}
              </h1>
              ${darkCompatibleBody}
              ${
                safeCtaHref && safeCtaLabel
                  ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:26px 0 6px 0;">
                      <tr>
                        <td align="center" class="email-btn-td" bgcolor="#961E32" style="background-color:#961E32;background-image:linear-gradient(#961E32,#961E32);border-radius:2px;">
                          <a href="${safeCtaHref}" class="email-btn-a" style="display:inline-block;padding:13px 26px;font-family:${SANS_FONT};font-size:13px;font-weight:600;letter-spacing:0.03em;color:#FFFFFF;text-decoration:none;border:1px solid #961E32;background-image:linear-gradient(#961E32,#961E32);">
                            <span style="color:#FFFFFF;">${safeCtaLabel}</span>
                          </a>
                        </td>
                      </tr>
                    </table>`
                  : ''
              }
              ${
                safeSecondaryHref
                  ? `<p class="email-muted" style="margin:14px 0 0 0;font-family:${SANS_FONT};font-size:12px;line-height:1.55;color:#6B6560;word-break:break-all;">
                      If the button does not open, copy and paste this link into your browser:<br />
                      <a href="${safeSecondaryHref}" class="email-link" style="color:#961E32;text-decoration:underline;">${safeSecondaryHref}</a>
                    </p>`
                  : ''
              }
              ${
                safeFootnote
                  ? `<p class="email-footnote" style="margin:22px 0 0 0;padding-top:18px;border-top:1px solid #E6E1D8;font-family:${SANS_FONT};font-size:12px;line-height:1.6;color:#6B6560;">
                      ${safeFootnote}
                    </p>`
                  : ''
              }
            </td>
          </tr>
          <!-- Sophisticated Footer -->
          <tr>
            <td class="email-footer email-footer-pad" bgcolor="#F2EFE8" style="padding:22px 36px;background-color:#F2EFE8;border-top:1px solid #E6E1D8;">
              <p class="email-text" style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:12px;font-weight:600;color:#201D1D;">
                Strovyn Painting Co. &middot; ABN ${BUSINESS_ABN}
              </p>
              <p class="email-muted" style="margin:0 0 10px 0;font-family:${SANS_FONT};font-size:12px;line-height:1.6;color:#6B6560;">
                ${BUSINESS_LOCATION} &middot;
                <a href="tel:${BUSINESS_PHONE.replace(/\s+/g, '')}" class="email-text" style="color:#201D1D;text-decoration:none;">${BUSINESS_PHONE}</a> &middot;
                <a href="mailto:${BUSINESS_EMAIL}" class="email-text" style="color:#201D1D;text-decoration:none;">${BUSINESS_EMAIL}</a>
              </p>
              <p class="email-muted" style="margin:0;font-family:${SANS_FONT};font-size:11px;color:#6B6560;">
                <a href="${SITE_URL}" class="email-link" style="color:#961E32;text-decoration:none;">strovyn.com</a>
                &nbsp;&middot;&nbsp;
                <a href="${INSTAGRAM_URL}" class="email-muted" style="color:#6B6560;text-decoration:none;">Instagram</a>
                &nbsp;&middot;&nbsp;
                <a href="${FACEBOOK_URL}" class="email-muted" style="color:#6B6560;text-decoration:none;">Facebook</a>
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
    ? 'Uploaded securely (sign in to the Admin Portal to download)'
    : 'None';
  const adminHref = buildAdminHref('/admin/quotes');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      You are receiving this internal operational notice because a prospective client has submitted a quotation enquiry through strovyn.com.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 18px 0;">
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
    </table>
    <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
      <strong style="color:#201D1D;">Next steps:</strong> Sign in to the protected Staff &amp; CMS Portal to review the scope, assign an estimator, and respond via the client&apos;s preferred contact method.
    </p>`;

  return {
    subject: `New Quotation Request: ${input.fullName} (${input.serviceRequired})`,
    html: renderBrandedEmailLayout({
      preheader: `New quotation request from ${input.fullName} for ${input.serviceRequired}.`,
      eyebrow: 'Internal Operations · Quotations',
      heading: 'New Strovyn Quotation Request',
      bodyHtml,
      ctaLabel: 'Review in Quote Queue',
      ctaHref: adminHref,
      footnote:
        'Sent to authorised Strovyn Painting Co. staff. Do not forward sensitive client contact details outside approved company channels.',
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
    ? 'Uploaded securely (sign in to the Admin Portal to view)'
    : 'None attached';
  const adminHref = buildAdminHref('/admin/applications');

  const bodyHtml = `
    <p style="margin:0 0 18px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      You are receiving this internal recruitment notice because a candidate has submitted an employment application through strovyn.com.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Applicant', input.fullName],
        ['Position', input.position],
        ['Email', input.email],
        ['Phone', input.phone],
        ['Experience', exp],
        ['CV / Resume', resumeText],
        ['Portfolio', portfolio],
      ])}
    </table>
    <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
      <strong style="color:#201D1D;">Next steps:</strong> Sign in to the Careers &amp; Applications section of the Staff Portal to review the applicant&apos;s details and download any attached CV securely.
    </p>`;

  return {
    subject: `New Candidate Application: ${input.fullName} (${input.position})`,
    html: renderBrandedEmailLayout({
      preheader: `New candidate application from ${input.fullName} for ${input.position}.`,
      eyebrow: 'Internal Operations · Recruitment',
      heading: 'New Candidate Application',
      bodyHtml,
      ctaLabel: 'Review Application in Portal',
      ctaHref: adminHref,
      footnote:
        'Applicant documents remain stored in private encrypted storage and are accessible only to authorised hiring staff.',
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
    <p style="margin:0 0 18px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      You are receiving this internal notice because a client has submitted feedback for management review.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 18px 0;">
      ${renderKeyValueRows([
        ['Client', input.customerName],
        ['Rating', `${input.rating} / 5`],
        ['Project Reference', projectRef],
        ['Message', input.message],
      ])}
    </table>
    <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
      <strong style="color:#201D1D;">Next steps:</strong> Review the submission in the Feedback queue to follow up or approve publication as a verified testimonial if permission was granted.
    </p>`;

  return {
    subject: `New Client Evaluation (${input.rating}/5): ${input.customerName}`,
    html: renderBrandedEmailLayout({
      preheader: `Client feedback (${input.rating}/5) received from ${input.customerName}.`,
      eyebrow: 'Internal Operations · Client Feedback',
      heading: 'New Client Evaluation',
      bodyHtml,
      ctaLabel: 'Review Feedback in Portal',
      ctaHref: adminHref,
      footnote:
        'Sent to authorised Strovyn Painting Co. staff for quality assurance and testimonial moderation.',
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
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      A new insurance enquiry has been logged securely. Customer contact details and private attachment links are omitted from email transit.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
      ${renderKeyValueRows([
        ['Reference Code', input.referenceCode],
        ['Enquiry Type', kindLabel],
        ['Category', input.subCategoryLabel],
        ['Priority', input.isUrgent ? 'Urgent — Prompt Review Required' : 'Standard'],
        ['Attachments', `${input.attachmentCount} private file(s)`],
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
      `Priority: ${input.isUrgent ? 'Urgent' : 'Standard'}`,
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
  const serviceLabel = input.serviceRequired?.trim() || 'Painting Consultation';
  const rows: Array<[string, string]> = [
    ['Client', input.recipientName],
    ...(input.referenceId ? ([['Reference', input.referenceId]] as Array<[string, string]>) : []),
    ['Selected Service', serviceLabel],
    ...(input.projectLocation ? ([['Location', input.projectLocation]] as Array<[string, string]>) : []),
    ['Status', 'Received — Under Review'],
  ];

  const cta = resolveServiceCta(input.serviceRequired);

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Thank you for contacting Strovyn Painting Co. We have received your quotation enquiry and our Adelaide estimating team is reviewing your project scope.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 20px 0;">
      ${renderKeyValueRows(rows)}
    </table>
    <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#201D1D;">
      <strong>Next steps:</strong> Our team will review your substrate and finish requirements and contact you via your preferred method to discuss the scope or arrange an on-site consultation.
    </p>`;

  return {
    subject: `Quotation enquiry received — Strovyn Painting Co.`,
    html: renderBrandedEmailLayout({
      preheader: 'Thank you for your quotation enquiry with Strovyn Painting Co.',
      eyebrow: 'Quotation Confirmation',
      heading: 'Your project starts here.',
      bodyHtml,
      ...(cta ? { ctaLabel: cta.label, ctaHref: cta.href } : {}),
      footnote: `This confirmation acknowledges receipt and does not constitute a quotation or binding offer. To share additional project details, simply reply to this email or call ${BUSINESS_PHONE}.`,
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      'Thank you for contacting Strovyn Painting Co. We have received your quotation enquiry and our Adelaide estimating team is reviewing your project scope.',
      '',
      ...(input.referenceId ? [`Reference: ${input.referenceId}`] : []),
      `Selected Service: ${serviceLabel}`,
      ...(input.projectLocation ? [`Location: ${input.projectLocation}`] : []),
      'Status: Received — Under Review',
      '',
      'Next steps: Our team will review your requirements and contact you via your preferred method to discuss the scope or arrange an on-site consultation.',
      'This confirmation acknowledges receipt and does not constitute a quotation or binding offer.',
      ...(cta ? ['', `${cta.label}: ${cta.href}`] : []),
      `Contact: ${BUSINESS_PHONE} · ${BUSINESS_EMAIL}`,
    ].join('\n'),
  };
}

export function buildCustomerContactConfirmationEmail(input: {
  recipientName: string;
  referenceId?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const rows: Array<[string, string]> = [
    ['Client', input.recipientName],
    ...(input.referenceId ? ([['Reference', input.referenceId]] as Array<[string, string]>) : []),
    ['Status', 'Received'],
  ];

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Thank you for reaching out to Strovyn Painting Co. Your enquiry has been recorded and a member of our Adelaide team will be in touch.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
      ${renderKeyValueRows(rows)}
    </table>`;

  return {
    subject: 'We received your enquiry — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Your enquiry to Strovyn Painting Co. has been recorded.',
      eyebrow: 'Enquiry Confirmation',
      heading: 'Thank you for getting in touch.',
      bodyHtml,
      footnote: `If your enquiry is urgent, please call us directly on ${BUSINESS_PHONE}.`,
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      'Thank you for reaching out to Strovyn Painting Co. Your enquiry has been recorded and a member of our Adelaide team will be in touch.',
      ...(input.referenceId ? [`Reference: ${input.referenceId}`] : []),
      `Phone: ${BUSINESS_PHONE}`,
    ].join('\n'),
  };
}

export function buildCustomerInsuranceConfirmationEmail(input: {
  recipientName: string;
  referenceCode: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Your insurance enquiry has been securely recorded. Please keep the reference code below for any follow-up correspondence.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
      ${renderKeyValueRows([
        ['Reference Code', input.referenceCode],
        ['Status', 'Logged for Administrative Review'],
      ])}
    </table>`;

  return {
    subject: `Insurance Enquiry Confirmation (${input.referenceCode}) — Strovyn Painting Co.`,
    html: renderBrandedEmailLayout({
      preheader: `Confirmation for insurance enquiry ${input.referenceCode}.`,
      eyebrow: 'Compliance Confirmation',
      heading: 'Insurance enquiry recorded.',
      bodyHtml,
      footnote:
        'For privacy, submitted details and any supporting files are stored securely and omitted from this email.',
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      `Your insurance enquiry has been securely recorded. Reference Code: ${input.referenceCode}.`,
      `Phone: ${BUSINESS_PHONE}`,
    ].join('\n'),
  };
}

export function buildCustomerFeedbackAckEmail(input: {
  recipientName: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 10px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Thank you for taking the time to share your feedback with Strovyn Painting Co. All client evaluations are reviewed by management prior to any publication.
    </p>`;

  return {
    subject: 'Thank you for your feedback — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Thank you for sharing your experience with Strovyn Painting Co.',
      eyebrow: 'Client Feedback',
      heading: 'Thank you for your feedback.',
      bodyHtml,
      footnote: `Strovyn Painting Co. · ${BUSINESS_LOCATION}`,
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      'Thank you for taking the time to share your feedback with Strovyn Painting Co. All client evaluations are reviewed by management prior to any publication.',
    ].join('\n'),
  };
}

export function buildCustomerApplicationConfirmationEmail(input: {
  recipientName: string;
  position?: string;
}): BrandedEmailPayload {
  const safeName = escapeHtml(input.recipientName);
  const rows: Array<[string, string]> = [
    ['Applicant', input.recipientName],
    ...(input.position ? ([['Position', input.position]] as Array<[string, string]>) : []),
    ['Status', 'Application Received'],
  ];

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Thank you for applying to join Strovyn Painting Co. We have received your application and will review your experience carefully.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
      ${renderKeyValueRows(rows)}
    </table>`;

  return {
    subject: 'Application received — Strovyn Painting Co. Careers',
    html: renderBrandedEmailLayout({
      preheader: 'Your application to Strovyn Painting Co. has been received.',
      eyebrow: 'Careers Confirmation',
      heading: 'Your application has been received.',
      bodyHtml,
      ctaLabel: 'View Careers',
      ctaHref: `${SITE_URL}/careers`,
      footnote: 'If your background matches our current team needs, we will contact you directly.',
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      'Thank you for applying to join Strovyn Painting Co. We have received your application and will review your experience carefully.',
      ...(input.position ? [`Position: ${input.position}`] : []),
      `Careers: ${SITE_URL}/careers`,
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
    ...(input.note ? ([['Details', input.note]] as Array<[string, string]>) : []),
  ];

  const bodyHtml = `
    <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      Dear ${safeName},
    </p>
    <p style="margin:0 0 20px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
      There is an update regarding your enquiry with Strovyn Painting Co.
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
      ${renderKeyValueRows(rows)}
    </table>`;

  return {
    subject: `Enquiry Update (${input.referenceId}) — Strovyn Painting Co.`,
    html: renderBrandedEmailLayout({
      preheader: `Status update for reference ${input.referenceId}: ${input.newStatus}.`,
      eyebrow: 'Enquiry Update',
      heading: 'An update on your enquiry.',
      bodyHtml,
      ctaLabel: 'Contact Strovyn',
      ctaHref: `${SITE_URL}/contact`,
    }),
    text: [
      `Dear ${input.recipientName},`,
      '',
      `Status update for reference ${input.referenceId}: ${input.newStatus}.`,
      ...(input.note ? [`Details: ${input.note}`] : []),
      `Contact: ${SITE_URL}/contact`,
    ].join('\n'),
  };
}

/**
 * Backward-compatible wrapper used by existing submission routes.
 */
export function buildCustomerAcknowledgmentEmail(input: {
  recipientName: string;
  submissionType: 'quote' | 'application' | 'feedback' | 'contact';
  serviceRequired?: string;
  projectLocation?: string;
}): BrandedEmailPayload {
  switch (input.submissionType) {
    case 'quote':
      return buildCustomerQuoteReceivedEmail({
        recipientName: input.recipientName,
        serviceRequired: input.serviceRequired,
        projectLocation: input.projectLocation,
      });
    case 'application':
      return buildCustomerApplicationConfirmationEmail({
        recipientName: input.recipientName,
      });
    case 'feedback':
      return buildCustomerFeedbackAckEmail({
        recipientName: input.recipientName,
      });
    case 'contact':
      return buildCustomerContactConfirmationEmail({
        recipientName: input.recipientName,
      });
  }
}

// ============================================================================
// 3. SUPABASE STAFF AUTHENTICATION TEMPLATES (GoTrue / Custom SMTP)
// ============================================================================

export function buildSupabaseAuthTemplates() {
  return {
    invite: {
      subject: 'Welcome to Strovyn Painting Co. — Activate Your Staff Portal Account',
      html: renderBrandedEmailLayout({
        preheader:
          'You have been invited to the Strovyn Painting Co. Staff & CMS Portal. Activate your account to get started.',
        eyebrow: 'Staff Onboarding · Account Invitation',
        heading: 'Welcome to the Strovyn Staff Portal.',
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
            Welcome to Strovyn Painting Co. An administrator has provisioned a staff account for you to access the Strovyn Staff &amp; CMS Portal.
          </p>
          <p style="margin:0 0 18px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
            The Staff Portal provides role-based access to Adelaide client quotation queues, project galleries, editorial articles, recruitment records, and operational tools.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 18px 0;">
            ${renderKeyValueRows([
              ['Step 1 · Activate', 'Select "Accept Invitation & Activate Account" below to verify your email address.'],
              ['Step 2 · Password', 'Create a strong, unique password for your Strovyn staff account.'],
              ['Step 3 · Sign In', 'Access the Staff Portal anytime at strovyn.com/admin using your email and password.'],
            ])}
          </table>
          <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
            <strong style="color:#201D1D;">Security &amp; Support:</strong> Do not forward or share this invitation link. If you have any difficulty activating your account, please contact ${BUSINESS_EMAIL} or call ${BUSINESS_PHONE}.
          </p>`,
        ctaLabel: 'Accept Invitation & Activate Account',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        footnote:
          'This invitation link expires automatically and can only be used once. If you were not expecting an invitation from Strovyn Painting Co., you may safely disregard this email or notify strovyn@gmail.com.',
      }),
    },
    confirmation: {
      subject: 'Confirm Your Staff Account — Strovyn Painting Co.',
      html: renderBrandedEmailLayout({
        preheader: 'Confirm your email address to complete activation of your Strovyn Staff Portal account.',
        eyebrow: 'Staff Portal · Account Activation',
        heading: 'Confirm your staff account.',
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
            You are receiving this message to verify your email address and complete activation of your Strovyn Painting Co. Staff &amp; CMS Portal account.
          </p>
          <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
            <strong style="color:#201D1D;">Next steps:</strong> Select the button below to confirm your email address. Once verified, you can sign in immediately with your credentials.
          </p>`,
        ctaLabel: 'Activate Staff Account',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        footnote:
          'For security, this activation link is single-use and time-limited. If you did not expect this message, please contact strovyn@gmail.com.',
      }),
    },
    recovery: {
      subject: 'Password Reset Request — Strovyn Staff Portal',
      html: renderBrandedEmailLayout({
        preheader: 'Use this secure single-use link to reset your Strovyn Painting Co. Staff Portal password.',
        eyebrow: 'Staff Portal · Security & Recovery',
        heading: 'Reset your Staff Portal password.',
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
            We received a request to reset the password for your Strovyn Painting Co. Staff &amp; CMS Portal account.
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 18px 0;">
            ${renderKeyValueRows([
              ['Action Required', 'Select "Reset Password" below and enter a strong new password.'],
              ['Link Security', 'This recovery link is single-use and expires automatically.'],
              ['Unsolicited Request', 'If you did not request a reset, ignore this email — your existing password remains unchanged.'],
            ])}
          </table>
          <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
            If you suspect unauthorised access to your account, please notify an administrator at ${BUSINESS_EMAIL} or ${BUSINESS_PHONE} immediately.
          </p>`,
        ctaLabel: 'Reset Password',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        footnote:
          'Never share your password or reset link with anyone. Strovyn Painting Co. staff will never ask for your password by email or phone.',
      }),
    },
    email_change: {
      subject: 'Confirm Your New Email Address — Strovyn Staff Portal',
      html: renderBrandedEmailLayout({
        preheader: 'Confirm your updated email address for the Strovyn Painting Co. Staff Portal.',
        eyebrow: 'Staff Portal · Account Security',
        heading: 'Confirm your new email address.',
        bodyHtml: `
          <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
            A request was submitted to update the sign-in email address for your Strovyn Painting Co. Staff Portal account from {{ .Email }} to {{ .NewEmail }}.
          </p>
          <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
            <strong style="color:#201D1D;">Next steps:</strong> Select the button below to confirm this change. This link is single-use and expires automatically.
          </p>`,
        ctaLabel: 'Confirm Email Change',
        ctaHref: '{{ .ConfirmationURL }}',
        secondaryLinkHref: '{{ .ConfirmationURL }}',
        footnote:
          'If you did not request this email address update, do not click the link and contact strovyn@gmail.com immediately.',
      }),
    },
  };
}

// ============================================================================
// 4. TEMPLATE-READY STAFF LIFECYCLE NOTIFICATIONS (Not Yet Wired to Routes)
// ============================================================================

export function buildStaffPasswordChangedEmail(input: {
  recipientName: string;
}): BrandedEmailPayload {
  const adminHref = buildAdminHref('/admin');
  return {
    subject: 'Your Staff Portal password was updated — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Security confirmation that your Strovyn Staff Portal password was changed.',
      eyebrow: 'Staff Portal · Security Notice',
      heading: 'Your password has been updated.',
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          Hello ${escapeHtml(input.recipientName)},
        </p>
        <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          This is a confirmation that the password for your Strovyn Painting Co. Staff Portal account was recently changed.
        </p>
        <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:14px;line-height:1.65;color:#6B6560;">
          If you made this change, no further action is required. If you did not authorise this change, contact ${BUSINESS_EMAIL} or ${BUSINESS_PHONE} immediately.
        </p>`,
      ctaLabel: 'Open Staff Portal',
      ctaHref: adminHref,
    }),
    text: `Hello ${input.recipientName},\n\nYour Strovyn Painting Co. Staff Portal password was recently changed. If you did not authorise this change, contact ${BUSINESS_EMAIL} or ${BUSINESS_PHONE} immediately.\n\nStaff Portal: ${adminHref}`,
  };
}

export function buildStaffRoleChangedEmail(input: {
  recipientName: string;
  newRole: string;
}): BrandedEmailPayload {
  const adminHref = buildAdminHref('/admin');
  return {
    subject: 'Staff Portal permissions updated — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: `Your Strovyn Staff Portal role has been updated to ${input.newRole}.`,
      eyebrow: 'Staff Portal · Role Update',
      heading: 'Your portal permissions were updated.',
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          Hello ${escapeHtml(input.recipientName)},
        </p>
        <p style="margin:0 0 16px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          An administrator has updated your access role in the Strovyn Painting Co. Staff &amp; CMS Portal.
        </p>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAE6DE;background-color:#FAF8F5;margin:0 0 8px 0;">
          ${renderKeyValueRows([['Assigned Role', input.newRole]])}
        </table>`,
      ctaLabel: 'Open Staff Portal',
      ctaHref: adminHref,
      footnote: `Questions about your permissions? Contact ${BUSINESS_EMAIL}.`,
    }),
    text: `Hello ${input.recipientName},\n\nYour Strovyn Staff Portal role has been updated to: ${input.newRole}.\nStaff Portal: ${adminHref}`,
  };
}

export function buildStaffAccountDeactivatedEmail(input: {
  recipientName: string;
}): BrandedEmailPayload {
  return {
    subject: 'Staff Portal access deactivated — Strovyn Painting Co.',
    html: renderBrandedEmailLayout({
      preheader: 'Your Strovyn Painting Co. Staff Portal account has been deactivated.',
      eyebrow: 'Staff Portal · Access Notice',
      heading: 'Your Staff Portal access has been deactivated.',
      bodyHtml: `
        <p style="margin:0 0 14px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          Hello ${escapeHtml(input.recipientName)},
        </p>
        <p style="margin:0 0 6px 0;font-family:${SANS_FONT};font-size:15px;line-height:1.65;color:#201D1D;">
          Your access to the Strovyn Painting Co. Staff &amp; CMS Portal has been deactivated by an administrator. If you believe this was done in error, please contact ${BUSINESS_EMAIL} or ${BUSINESS_PHONE}.
        </p>`,
    }),
    text: `Hello ${input.recipientName},\n\nYour Strovyn Painting Co. Staff Portal access has been deactivated by an administrator. Contact ${BUSINESS_EMAIL} or ${BUSINESS_PHONE} if you believe this was done in error.`,
  };
}
