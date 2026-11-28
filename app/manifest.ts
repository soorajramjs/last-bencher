import type { MetadataRoute } from 'next';

// Lets players "Add to Home Screen" and open it like an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Last Bencher',
    short_name: 'Last Bencher',
    description: 'School-bench games in one link: Pen Fight, Odd or Even, X·O and Paper Toss.',
    start_url: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fcf9f0',
    theme_color: '#fcf9f0',
    icons: [
      { src: '/icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
