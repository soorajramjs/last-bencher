import { ImageResponse } from 'next/og';
import { NotebookPens } from '@/components/BrandArt';

// The preview card shown when the link is shared (WhatsApp, X, LinkedIn…)
export const alt = 'Last Bencher: school-bench games in one link';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(<NotebookPens w={1200} h={630} title />, size);
}
