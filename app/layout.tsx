import type { Metadata, Viewport } from 'next';
import { Kalam, Gochi_Hand, Caveat } from 'next/font/google';
import './globals.css';

const kalam = Kalam({ subsets: ['latin'], weight: ['300', '400', '700'], variable: '--f-kalam' });
const gochi = Gochi_Hand({ subsets: ['latin'], weight: '400', variable: '--f-gochi' });
const caveat = Caveat({ subsets: ['latin'], weight: ['500', '700'], variable: '--f-caveat' });

// On Vercel this picks up the live address so link previews work; locally it falls back to localhost.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: 'Last Bencher · by Sooraj Ram',
  authors: [{ name: 'Sooraj Ram', url: 'https://github.com/soorajramjs' }],
  description: 'School-bench games in one link: Pen Fight, Odd or Even, X·O and Paper Toss. By Sooraj Ram.',
  appleWebApp: { capable: true, title: 'Last Bencher', statusBarStyle: 'default' },
  openGraph: { title: 'Last Bencher', description: 'Pen Fight, Odd or Even, X·O and Paper Toss: the last-bench games, in one link.', type: 'website' },
  twitter: { card: 'summary_large_image', title: 'Last Bencher', description: 'The last-bench games, in one link.' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#fcf9f0',
};

// Tells search engines who made this and which profiles are the same person.
const MADE_BY = {"@context": "https://schema.org", "@type": "WebApplication", "name": "Last Bencher", "author": {"@type": "Person", "name": "Sooraj Ram", "url": "https://github.com/soorajramjs", "sameAs": ["https://github.com/soorajramjs", "https://www.linkedin.com/in/sooraj-ram-4a206a162", "https://medium.com/@nytt_liv"]}};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${kalam.variable} ${gochi.variable} ${caveat.variable}`}>
      <body><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(MADE_BY) }} />
        <div className="app">{children}</div>
      </body>
    </html>
  );
}
