import { type SceneComponent, type Timeline, Explainer } from '../../lib/Explainer';
import { ThumbFrame } from '../../lib/Thumb';
import { C } from '../../lib/theme';
import { OR, RD, SLUG, TE } from './parts';
import { Asked, Intro, Question, S1Count, S1List, S1Machine, S1Start, Try1 } from './scenes1';
import { Recap, S2Answer, S2Eleven, S2Gap, S2Split, S2T23, Traps, Try2, Variant, VariantSol } from './scenes2';

export { SLUG };

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  's1-start': S1Start,
  's1-machine': S1Machine,
  's1-list': S1List,
  's1-count': S1Count,
  's2-gap': S2Gap,
  's2-split': S2Split,
  's2-eleven': S2Eleven,
  's2-twentythree': S2T23,
  's2-answer': S2Answer,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-sol': VariantSol,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

/** Thumb: orange 10 → 100 lead into a teal ring of blank dots ("…" hides the length), "÷ 2024" inside. No answer, no choices. */
export const Thumb: React.FC = () => {
  const cx = 310;
  const cy = 410;
  const R = 190;
  const pos = (deg: number) => [cx + R * Math.cos((deg * Math.PI) / 180), cy + R * Math.sin((deg * Math.PI) / 180)];
  const dots = [-60, -30, 0, 30, 60, 90, 120, 150];
  const tile = (x: number, y: number, t: string, c: string, fg: string, w = 150) => (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 45, width: w, height: 90, borderRadius: 20, background: c, color: fg, fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(30,40,80,0.18)' }}>{t}</div>
  );
  const [ex, ey] = pos(195);
  const [ax, ay] = pos(232);
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={[<span key="a" style={{ whiteSpace: 'nowrap' }}>It Starts</span>, <span key="b" style={{ color: '#ef4343', whiteSpace: 'nowrap' }}>Repeating</span>]}>
      <div style={{ position: 'relative', width: 620, height: 640 }}>
        <svg width={620} height={640} style={{ position: 'absolute', left: 0, top: 0 }}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={TE} strokeWidth={14} strokeDasharray="1000 0" opacity={0.35} />
          {dots.map((d) => { const [x, y] = pos(d); return <circle key={d} cx={x} cy={y} r={22} fill={TE} />; })}
          <line x1={185} y1={60} x2={247} y2={60} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <polygon points="262,60 244,48 244,72" fill={C.ink} />
          <line x1={356} y1={115} x2={336} y2={157} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
          <polygon points="326,173 345.9,160.7 324.5,149.7" fill={C.ink} />
          <polygon points={`${ax + 0.788 * 22},${ay - 0.616 * 22} ${ax - 0.788 * 8 + 0.616 * 16},${ay + 0.616 * 8 + 0.788 * 16} ${ax - 0.788 * 8 - 0.616 * 16},${ay + 0.616 * 8 - 0.788 * 16}`} fill={TE} />
        </svg>
        {tile(110, 60, '10', OR, '#3a2a00', 130)}
        {tile(340, 60, '100', OR, '#3a2a00', 150)}
        {tile(cx, cy - R, '1000', TE, '#fff', 150)}
        <div style={{ position: 'absolute', left: ex - 45, top: ey - 50, width: 90, textAlign: 'center', background: C.bg, fontSize: 80, fontWeight: 900, color: TE, lineHeight: 1 }}>…</div>
        <div style={{ position: 'absolute', left: cx - 150, top: cy - 45, width: 300, textAlign: 'center', fontSize: 78, fontWeight: 900 }}>÷ 2024</div>
      </div>
    </ThumbFrame>
  );
};
