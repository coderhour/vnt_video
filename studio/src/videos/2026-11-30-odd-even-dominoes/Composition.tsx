import { type SceneComponent, Explainer, type Timeline } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { EV, OD, RD, SLUG } from './parts';
import { Asked, Cases, Dominoes, Intro, Question, Try1 } from './s1';
import { Glue, Recap, Traps, TwoEach, Try2, VA, Variant } from './s2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  dominoes: Dominoes,
  cases: Cases,
  'two-each': TwoEach,
  glue: Glue,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VA,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) => (timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style" /> : null);

// ---------- thumbnail: "Think It's 68?" over the dominoes, with the 2-3 clash bar ----------
export const Thumb: React.FC = () => {
  const dw = 200, dh = 112, ts = 88;
  const cxs = [110, 340, 570];
  const rows = [120, 330];
  const dom = (i: number) => ({ x: cxs[(i - 1) % 3], y: rows[i <= 3 ? 0 : 1] });
  const tile = (n: number) => {
    const d = dom(Math.ceil(n / 2));
    return { x: d.x + (n % 2 ? -50 : 50), y: d.y };
  };
  const bad = (n: number) => n === 2 || n === 3;
  const t2 = tile(2), t3 = tile(3);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a">Think</span>, <span key="b" style={{ color: RD }}>It&apos;s 68?</span>]}>
      <svg viewBox="0 0 680 460" style={{ width: '100%', height: '100%' }}>
        {[1, 2, 3, 4, 5, 6].map((i) => {
          const d = dom(i);
          return <rect key={i} x={d.x - dw / 2} y={d.y - dh / 2} width={dw} height={dh} rx={26} fill="#fff" stroke="#c4cad6" strokeWidth={4} />;
        })}
        {range12().map((n) => {
          const p = tile(n);
          const odd = n % 2 === 1;
          const col = bad(n) ? RD : odd ? OD : EV;
          return (
            <g key={n}>
              <rect x={p.x - ts / 2} y={p.y - ts / 2} width={ts} height={ts} rx={16} fill={bad(n) ? RD : odd ? 'rgba(123,97,255,0.18)' : 'rgba(245,165,36,0.25)'} stroke={col} strokeWidth={4} />
              <text x={p.x} y={p.y + 17} textAnchor="middle" fontSize={50} fontWeight={900} fill={bad(n) ? '#fff' : C.ink}>{n}</text>
            </g>
          );
        })}
        <path d={`M ${t2.x + ts / 2} ${t2.y} H ${t3.x - ts / 2}`} stroke={RD} strokeWidth={22} strokeLinecap="round" />
      </svg>
    </ThumbFrame>
  );
};
const range12 = () => Array.from({ length: 12 }, (_, i) => i + 1);
