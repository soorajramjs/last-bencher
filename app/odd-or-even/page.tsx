import type { Metadata } from 'next';
import { Oswald } from 'next/font/google';
import OddOrEven from '@/components/odd-or-even/OddOrEven';

// Broadcast lettering for the School TV score strip (scoped to this game).
const oswald = Oswald({ subsets: ['latin'], weight: ['400', '600', '700'], variable: '--f-oswald' });

export const metadata: Metadata = { title: 'Odd or Even · Last Bencher' };

export default function OddOrEvenPage() {
  return <OddOrEven fontClass={oswald.variable} />;
}
