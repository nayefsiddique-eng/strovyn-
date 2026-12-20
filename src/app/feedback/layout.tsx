import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Client Feedback',
  description:
    'Share your project feedback with STROVYN Painting Co. across Adelaide, South Australia.',
  alternates: { canonical: '/feedback' },
};

export default function FeedbackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
