import type { Metadata } from 'next';
import PaperToss from '@/components/paper-toss/PaperToss';

export const metadata: Metadata = { title: 'Paper Toss · Last Bencher' };

export default function Page() {
  return <PaperToss />;
}
