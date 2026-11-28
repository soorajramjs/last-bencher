import type { Metadata } from 'next';
import { Permanent_Marker } from 'next/font/google';
import StoryComic from '@/components/story/StoryComic';

// Marker lettering for the sound effects (FLICK! TAK! WHO IS TALKING?!)
const marker = Permanent_Marker({ subsets: ['latin'], weight: '400', display: 'swap' });

export const metadata: Metadata = {
  title: 'Chapter 1: The New Kid · Last Bencher',
  description: 'Class 6B. Last bench. Window seat. How the new kid flicked Chintu off the desk.',
};

export default function StoryPage() {
  return <StoryComic marker={marker.style.fontFamily} />;
}
