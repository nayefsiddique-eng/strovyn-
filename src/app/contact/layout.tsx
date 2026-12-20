import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Request a Quote & Contact Us',
  description:
    'Request an obligation-free painting quotation or site consultation from STROVYN Painting Co. in Adelaide, South Australia.',
  alternates: { canonical: '/contact' },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
