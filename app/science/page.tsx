import Link from 'next/link';
import Shell from '@/components/Shell';
import { PEN } from '@/lib/pens';
import { penStats, FINGER_SPEED, FINGER_MASS, FINGER_E } from '@/lib/penStats';

export const metadata = { title: 'The Science of Pen Fight · Last Bencher' };

const SAMPLE = ['natraj', 'use-and-throw', '045', 'gripper', 'vector', 'jotter', 'kanwrite', 'boss-principal'];

function Exp({ n, title, aim, children }: { n: number; title: string; aim: string; children: React.ReactNode }) {
  return (
    <section style={{ marginTop: 26 }}>
      <div className="row" style={{ justifyContent: 'space-between', borderBottom: '2px solid var(--ink)' }}>
        <span className="h" style={{ fontSize: 22 }}>Experiment No. {n}</span><span className="small pencil">Date: ____ · Page {n + 1}</span>
      </div>
      <div className="h" style={{ fontSize: 24, marginTop: 4 }}><span className="hl">{title}</span></div>
      <div style={{ marginTop: 4 }}><b className="red">Aim:</b> {aim}</div>
      {children}
    </section>
  );
}
const Eq = ({ children, label }: { children: React.ReactNode; label?: string }) => (
  <div className="hbox" style={{ margin: '8px 0', padding: '8px 12px', fontFamily: 'Georgia, "Times New Roman", serif', fontSize: 18, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
    <span>{children}</span>{label && <span className="small pencil" style={{ fontFamily: 'var(--font-hand)' }}>({label})</span>}
  </div>
);
const Obs = ({ children }: { children: React.ReactNode }) => <div style={{ marginTop: 6 }}><b className="red">Observation:</b> {children}</div>;
const Res = ({ children }: { children: React.ReactNode }) => <div className="chit yellow" style={{ marginTop: 8, transform: 'rotate(-.5deg)' }}><b>Result:</b> {children}</div>;

export default function Science() {
  const rows = SAMPLE.map((id) => ({ p: PEN[id], s: penStats(PEN[id]) }));
  return (
    <Shell back="/" title="Index">
      <div style={{ textAlign: 'center', border: '3px double var(--ink)', padding: '14px 10px', background: '#fff' }}>
        <div className="small pencil" style={{ letterSpacing: 3 }}>LAST BENCHER HIGH SCHOOL</div>
        <div className="h" style={{ fontSize: 34, lineHeight: 1.05, marginTop: 4 }}>Physics Practical Record</div>
        <div className="h red" style={{ fontSize: 22 }}>The Science of Pen Fight</div>
        <div className="small" style={{ marginTop: 6 }}>Name: The Last Bencher · Class: 6–10 · Roll No. 41</div>
        <div className="tiny pencil" style={{ marginTop: 4 }}>Every number in the game comes from these experiments: real units (cm, g, s), measured where we could, estimated (and marked) where we couldn&apos;t.</div>
      </div>

      <div style={{ marginTop: 18 }}>
        <div className="h" style={{ fontSize: 22 }}>Index</div>
        <ol className="small" style={{ margin: '4px 0 0', paddingLeft: 20, lineHeight: 1.5 }}>
          <li>The flick: why light pens fly</li><li>Sliding friction: how far a pen goes</li><li>Rolling vs skidding: the round-barrel problem</li>
          <li>Spin: hitting off-centre</li><li>Collisions: heavy vs light</li><li>The fall rule: the balance point</li><li>Desk twists: ink, dents, fan</li><li>The computer opponent</li>
        </ol>
      </div>

      <Exp n={1} title="The flick: why light pens fly" aim="To find how fast a pen leaves your finger.">
        <div style={{ marginTop: 4 }}><b className="red">Theory:</b> A flick is a very short collision between your finger (an effective mass <i>M</i><sub>f</sub> moving at speed <i>u</i>) and the pen (mass <i>m</i>). Your finger has a fixed strength, so the pen&apos;s weight decides what that strength does. The impulse <i>J</i> it receives is:</div>
        <Eq label="1">J = (1 + e) · u / (1/M<sub>f</sub> + 1/m + r<sub>⊥</sub>²/I)</Eq>
        <Eq label="2">v = J / m</Eq>
        <div className="small">Here <i>e</i> = {FINGER_E} (finger–pen bounce), <i>M</i><sub>f</sub> = {FINGER_MASS} g, full power <i>u</i> = {FINGER_SPEED} cm/s, <i>r</i><sub>⊥</sub> = how far off-centre you hit, <i>I</i> = the pen&apos;s moment of inertia (Exp. 4).</div>
        <Obs>Same finger, different pens (full power, centre hit):</Obs>
        <table className="ix small" style={{ marginTop: 6 }}>
          <tbody>
            <tr className="h"><td>Pen</td><td>m (g)</td><td>v (cm/s)</td><td>Slide (cm)</td></tr>
            {rows.map(({ p, s }) => <tr key={p.id}><td>{p.name}</td><td>{p.mass}</td><td>{s.launch.toFixed(0)}</td><td>{s.range.toFixed(0)}</td></tr>)}
          </tbody>
        </table>
        <Res>A 4.5 g pencil leaves the finger more than twice as fast as a 34 g ebonite pen. Light pens fly; heavy pens are hard to move but also hard to push off.</Res>
      </Exp>

      <Exp n={2} title="Sliding friction: how far a pen goes" aim="To find the stopping distance of a sliding pen.">
        <div style={{ marginTop: 4 }}><b className="red">Theory:</b> Sliding friction slows the pen by a constant amount, whatever its weight (Coulomb friction):</div>
        <Eq label="3">a = μ · g&nbsp;&nbsp;&nbsp;→&nbsp;&nbsp;&nbsp;d = v² / (2 μ g)</Eq>
        <div className="small"><i>g</i> = 981 cm/s². For plastic on wood we used <b>μ = 0.30</b>, a measured value: PVC sliding on wood, 0.296 dry (arXiv:1902.03573), which matches an independent 0.31 ± 0.03. Pencil lacquer 0.35, rubber grips 0.45 and steel 0.25 are our estimates.</div>
        <Obs>Distance grows with the <i>square</i> of speed, so a heavy pen (slow off the finger) stops very quickly. Half power gives a quarter of the distance.</Obs>
        <Res>This is why weight matters so much: a pen twice as heavy leaves slower <i>and</i> loses distance by the square.</Res>
      </Exp>

      <Exp n={3} title="Rolling vs skidding: the round-barrel problem" aim="To see what happens when a round pen is hit side-on.">
        <svg width="100%" height="90" viewBox="0 0 320 90" style={{ marginTop: 6 }} aria-hidden>
          <line x1="10" y1="70" x2="310" y2="70" stroke="#1d3a9a" strokeWidth="2" />
          <circle cx="60" cy="52" r="18" fill="#fff" stroke="#1d3a9a" strokeWidth="2.5" /><path d="M60 52 L60 34" stroke="#d23a2f" strokeWidth="2.5" />
          <text x="40" y="88" fontSize="11" fill="#1d3a9a">skids first</text>
          <path d="M95 52 H150" stroke="#d23a2f" strokeWidth="2.5" markerEnd="url(#ar)" />
          <circle cx="200" cy="52" r="18" fill="#fff" stroke="#1d3a9a" strokeWidth="2.5" /><path d="M200 52 L213 39" stroke="#d23a2f" strokeWidth="2.5" />
          <text x="178" y="88" fontSize="11" fill="#1d3a9a">then rolls</text>
          <path d="M235 52 H300" stroke="#1d3a9a" strokeWidth="2" strokeDasharray="4 4" />
          <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8 Z" fill="#d23a2f" /></marker></defs>
        </svg>
        <div><b className="red">Theory:</b> Hit side-on, a round barrel first <i>skids</i>; friction spins it up until it rolls cleanly. For a barrel with axial inertia <i>I</i><sub>a</sub>:</div>
        <Eq label="4">v<sub>roll</sub> = v₀ / (1 + I<sub>a</sub> / m r²)</Eq>
        <div className="small">Once rolling, only rolling resistance slows it (we use 0.03, an estimate, since we found no measured value for a pen on a desk). Hexagonal pencils resist rolling; triangular grips don&apos;t roll at all. A <b>clip</b> drags on the desk, so a rolling pen swings round it instead of rolling off.</div>
        <Res>Never hit a round, clip-less pen side-on near the edge… unless it&apos;s theirs.</Res>
      </Exp>

      <Exp n={4} title="Spin: hitting off-centre" aim="To find how much a pen spins when flicked near its end.">
        <Eq label="5">I = m L² / 12&nbsp;&nbsp;&nbsp;&nbsp;Δω = J · r<sub>⊥</sub> / I</Eq>
        <Obs>Flicking near the tip turns part of the push into spin, and the pen travels less far. Short, light pens spin fastest; long, heavy ones barely turn.</Obs>
        <Res>Centre hits for distance, end hits for turning a pen to face the edge.</Res>
      </Exp>

      <Exp n={5} title="Collisions: heavy vs light" aim="To see what happens when two pens hit.">
        <Eq label="6">m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂,&nbsp;&nbsp;&nbsp;v₂ − v₁ = −e (u₂ − u₁)</Eq>
        <div className="small">Momentum is shared; <i>e</i> (bounce) depends on the materials: steel 0.7, plastic 0.55, rubber grips 0.4, ebonite 0.45. Contacts are solved along the line between the two closest points of the pens, with friction where they rub.</div>
        <Res>A heavy pen hitting a light one sends it flying and keeps going; a light pen hitting a heavy one bounces back.</Res>
      </Exp>

      <Exp n={6} title="The fall rule: the balance point" aim="To decide exactly when a pen is off the desk.">
        <div style={{ marginTop: 4 }}>A pen falls only when its <b>centre of mass</b> (balance point) crosses the desk edge, not when the tip pokes over. Caps make pens heavier at one end, so a capped pen can teeter with its tip hanging off and survive.</div>
        <Res>Pens can hang on the edge, just like on a real bench.</Res>
      </Exp>

      <Exp n={7} title="Desk twists: ink, dents and the fan" aim="To model the desks of the later classes.">
        <ul className="small" style={{ margin: '6px 0 0', paddingLeft: 18, lineHeight: 1.5 }}>
          <li><b>Ink spill:</b> friction × 0.35. Pens skate across it.</li>
          <li><b>Compass dents:</b> friction × 2.2. Pens stop dead.</li>
          <li><b>Ceiling fan:</b> a sideways force proportional to the pen&apos;s side area, F ∝ L · 2r. Since a = F/m, light pens drift more. Too weak to start a resting pen (it can&apos;t beat μmg).</li>
          <li><b>Geometry box:</b> the balance point lands inside, and you&apos;re out.</li>
          <li><b>Eraser and sharpener</b> are pushable bodies (12 g, 25 g); the <b>ruler</b> and <b>books</b> are fixed walls.</li>
        </ul>
      </Exp>

      <Exp n={8} title="The computer opponent" aim="To build a rival that plays fair.">
        <div className="small" style={{ marginTop: 4 }}>The physics runs in fixed steps of 1/240 s, so the same flick always gives the same result. On its turn the computer runs up to 160 imaginary flicks in a copy of the desk (12 on Easy, 160 for the Topper), scores each one (push you to the edge, stay safe, stay quiet), then plays the best with a little hand-wobble. It obeys exactly the same physics as you.</div>
      </Exp>

      <section style={{ marginTop: 26 }}>
        <div className="h" style={{ fontSize: 22, borderBottom: '2px solid var(--ink)' }}>References</div>
        <ol className="small" style={{ paddingLeft: 20, lineHeight: 1.45 }}>
          <li>Kinetic friction of PVC on wood (0.296 dry, 0.324 wet): <i>Minimal Tools for Accurately Measuring the Coefficient of Kinetic Friction</i>, arXiv:1902.03573.</li>
          <li>BIC Cristal mass, 5.8 g: BIC Cristal 75th-anniversary press kit; size 147 × 8.3 mm: product data sheet.</li>
          <li>HB pencil 175 mm, 4.2–4.9 g: manufacturer listings (Faber-Castell Grip 2001 and others).</li>
          <li>Pen masses for steel click pens, fountain pens and Indian ebonite pens: retailer specs and pen-review weigh-ins (Kanwrite Heritage 21 g; Lotus Shikhar 24 g).</li>
          <li>Rigid-body mechanics (impulse, Coulomb friction, rolling, moment of inertia): standard undergraduate mechanics.</li>
        </ol>
        <div className="tiny pencil">Full table of pen values and how sure we are of each: PEN_DATA.md in the project.</div>
        <div className="row" style={{ marginTop: 12, flexWrap: 'wrap' }}>
          <Link href="/showcase" className="btn yellow">See every pen&apos;s numbers</Link>
          <Link href="/blacklist" className="btn solid">Put it to the test</Link>
        </div>
        <div className="small pencil" style={{ marginTop: 10 }}>Teacher&apos;s remark: <span className="scrawl red" style={{ fontSize: 20 }}>Excellent. Now stop flicking pens in class.</span></div>
      </section>
    </Shell>
  );
}
