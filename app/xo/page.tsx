import Shell from '@/components/Shell';
import XOGame from '@/components/xo/XOGame';

export default function XOPage() {
  return (
    <Shell back="/" title="X · O">
      <XOGame />
    </Shell>
  );
}
