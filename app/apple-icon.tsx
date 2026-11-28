import { ImageResponse } from 'next/og';
import { NotebookPens } from '@/components/BrandArt';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(<NotebookPens w={180} h={180} />, size);
}
