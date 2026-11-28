import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="paper" style={{ minHeight: '100dvh', padding: '60px 20px 20px 66px' }}>
      <div className="h red" style={{ fontSize: 44, lineHeight: 1, transform: 'rotate(-2deg)' }}>Page torn out!</div>
      <p style={{ fontSize: 18 }}>This page isn&apos;t in the notebook. Someone must have made a paper plane out of it.</p>
      <Link href="/" className="btn solid">Back to the index</Link>
    </div>
  );
}
