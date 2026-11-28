import { ImageResponse } from 'next/og';
import { NotebookPens } from '@/components/BrandArt';

// PNG app icons, used by browsers and the install-to-home-screen manifest: /icon/192 and /icon/512
export function generateImageMetadata() {
  return [
    { id: '192', size: { width: 192, height: 192 }, contentType: 'image/png' },
    { id: '512', size: { width: 512, height: 512 }, contentType: 'image/png' },
  ];
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const s = Number(await id) || 512;
  return new ImageResponse(<NotebookPens w={s} h={s} />, { width: s, height: s });
}
