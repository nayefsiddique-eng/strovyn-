export type StrovynEventName =
  | 'generate_lead'
  | 'contact_enquiry'
  | 'insurance_enquiry'
  | 'career_application'
  | 'feedback_submit'
  | 'visualiser_preview'
  | 'stro_ai_chat';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export function trackStrovynEvent(
  eventName: StrovynEventName,
  params?: Record<string, string | number | boolean>
): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, params ?? {});
  } catch {
    // Non-blocking analytics
  }
}
