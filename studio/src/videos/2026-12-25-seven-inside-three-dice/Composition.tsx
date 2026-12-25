import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { Stage } from '../../lib/grid';
import { NUNITO } from '../../lib/fonts';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-25-seven-inside-three-dice';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);
const T = String.raw;

// partner colours: {1,6} green, {2,5} purple, {3,4} amber; red only for traps / thrown-out; blue = a new number
const GR = '#0cc281';
const PU = '#7b61ff';
const AM = '#f59e0b';
const RD = '#ef4343';
const BL = '#3b82f6';
const GOOD = '#21c45d';
const GREY = '#b8bdca';
const pc = (v: number) => (v === 1 || v === 6 ? GR : v === 2 || v === 5 ? PU : AM);
const tc = (v: number) => T`\textcolor{${pc(v)}}{${v}}`;
const FAR = 1e7;

// ---------- dice ----------
const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.25, 0.25], [0.75, 0.75]],
  3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
  4: [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]],
  5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
  6: [[0.25, 0.25], [0.25, 0.5], [0.25, 0.75], [0.75, 0.25], [0.75, 0.5], [0.75, 0.75]],
};
const Die: React.FC<{ x: number; y: number; v: number; size?: number; bc?: string; o?: number; s?: number; dashed?: boolean; clip?: number }> = ({ x, y, v, size = 130, bc = '#333', o = 1, s = 1, dashed, clip }) => {
  if (o <= 0) return null;
  const bw = bc === '#333' ? 4 : 8;
  const off = size * 0.085 + bw; // pips are placed from inside the border
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', background: '#fff', border: `${bw}px ${dashed ? 'dashed' : 'solid'} ${bc}`, borderRadius: size * 0.17, opacity: o, transform: `scale(${s})`, boxShadow: '0 6px 16px rgba(30,40,80,0.16)', clipPath: clip !== undefined ? `inset(0 ${(1 - clip) * 100}% 0 0)` : undefined }}>
      {PIPS[v].map(([px, py], i) => (
        <div key={i} style={{ position: 'absolute', left: px * size - off, top: py * size - off, width: size * 0.17, height: size * 0.17, borderRadius: '50%', background: '#333' }} />
      ))}
    </div>
  );
};
const QDie: React.FC<{ x: number; y: number; size?: number; o?: number; bc?: string; text?: string }> = ({ x, y, size = 200, o = 1, bc = '#333', text = '?' }) =>
  o <= 0 ? null : (
    <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', background: '#fff', border: `${bc === '#333' ? 4 : 8}px solid ${bc}`, borderRadius: size * 0.17, opacity: o, boxShadow: '0 6px 16px rgba(30,40,80,0.16)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: C.violet }}>
      {text}
    </div>
  );
/** A numbered tile (the six possible numbers). */
const Tile: React.FC<{ x: number; y: number; v: number; size?: number; ring?: string; dashed?: boolean; cross?: number; o?: number }> = ({ x, y, v, size = 110, ring, dashed, cross = 0, o = 1 }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: size, height: size, boxSizing: 'border-box', opacity: o, background: cross > 0.5 ? '#e9ebf1' : '#fff', border: `${ring ? 8 : 4}px ${dashed ? 'dashed' : 'solid'} ${ring ?? '#333'}`, borderRadius: size * 0.17, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.6, fontWeight: 900, color: cross > 0.5 ? GREY : C.ink }}>
    {v}
    {cross > 0 && (
      <svg width={size} height={size} style={{ position: 'absolute', left: -4, top: -4, opacity: cross }} viewBox="0 0 100 100">
        <path d="M18 18 L82 82 M82 18 L18 82" stroke={RD} strokeWidth={9} strokeLinecap="round" />
      </svg>
    )}
  </div>
);

/** An arc over two points with a "7" disc. */
const Arc: React.FC<{ x1: number; x2: number; y: number; h: number; prog?: number; o?: number; color?: string; label?: string | null; lr?: number; w?: number }> = ({ x1, x2, y, h, prog = 1, o = 1, color = RD, label = '7', lr = 36, w = 9 }) => {
  if (o <= 0 || prog <= 0) return null;
  const mx = (x1 + x2) / 2;
  return (
    <g opacity={o}>
      <path d={`M ${x1} ${y} Q ${mx} ${y - 2 * h} ${x2} ${y}`} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - prog} />
      {label && prog > 0.85 && (
        <>
          <circle cx={mx} cy={y - h} r={lr} fill={color} />
          <text x={mx} y={y - h} fill="#fff" fontFamily={NUNITO} fontWeight={900} fontSize={lr * 1.3} textAnchor="middle" dominantBaseline="central">
            {label}
          </text>
        </>
      )}
    </g>
  );
};

// ---------- layout helpers ----------
const G: React.FC<{ a?: number; b?: number; children: React.ReactNode }> = ({ a = 0, b = FAR, children }) => {
  const f = useCurrentFrame();
  const o = (a <= 0 ? 1 : ease(f, a, 10)) * (1 - ease(f, b - 10, 10));
  if (o <= 0.001) return null;
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};
const X: React.FC<{ x: number; y: number; start: number; tex: string; size?: number; color?: string; w?: number; center?: boolean }> = ({ x, y, start, tex, size = 64, color = C.ink, w, center }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};
const Note: React.FC<{ x: number; y: number; start: number; w?: number; size?: number; color?: string; center?: boolean; weight?: number; children: React.ReactNode }> = ({ x, y, start, w = 900, size = 50, color = C.ink, center, weight = 800, children }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 12);
  if (o <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, fontSize: size, fontWeight: weight, color, lineHeight: 1.25, textAlign: center ? 'center' : 'left', whiteSpace: 'nowrap', opacity: o, transform: `translateY(${(1 - o) * 20}px)` }}>{children}</div>
  );
};
const Box: React.FC<{ x: number; y: number; w: number; h?: number; start: number; color?: string; fill?: string; dashed?: boolean; size?: number; children: React.ReactNode }> = ({ x, y, w, h, start, color = C.violet, fill = C.card, dashed, size = 52, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: fill, border: `6px ${dashed ? 'dashed' : 'solid'} ${color}`, borderRadius: 28, padding: '14px 26px', textAlign: 'center', fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};
const Tag: React.FC<{ x: number; y: number; start: number; color: string; size?: number; children: React.ReactNode }> = ({ x, y, start, color, size = 44, children }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: color, color: '#fff', borderRadius: 999, padding: '6px 26px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', transform: `scale(${p})`, transformOrigin: 'left center' }}>
      {children}
    </div>
  );
};
const Mk: React.FC<{ p: number; children: React.ReactNode }> = ({ p, children }) => (
  <span style={{ background: `rgba(123,97,255,${0.22 * p})`, borderRadius: 10, padding: '0 8px', color: p > 0.5 ? C.violet : C.ink }}>{children}</span>
);
/** A column of n dots; each dot is one roll. */
const DotCol: React.FC<{ cx: number; y: number; n: number; start: number; color?: string; r?: number; gap?: number }> = ({ cx, y, n, start, color = BL, r = 14, gap = 38 }) => {
  const f = useCurrentFrame();
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const p = ease(f, start + i * 3, 8);
        return p > 0 ? <div key={i} style={{ position: 'absolute', left: cx - r, top: y + i * gap, width: 2 * r, height: 2 * r, borderRadius: '50%', background: color, opacity: p }} /> : null;
      })}
    </>
  );
};
const Cross: React.FC<{ x: number; y: number; size: number; start: number }> = ({ x, y, size, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 10);
  if (p <= 0) return null;
  return (
    <svg style={{ position: 'absolute', left: x, top: y, opacity: p }} width={size} height={size} viewBox="0 0 100 100">
      <path d="M12 12 L88 88 M88 12 L12 88" stroke={RD} strokeWidth={10} strokeLinecap="round" />
    </svg>
  );
};
/** ÷ n arrows on both sides of a fraction. */
const DivArrows: React.FC<{ x: number; y: number; label: string; o: number }> = ({ x, y, label, o }) =>
  o <= 0 ? null : (
    <svg style={{ position: 'absolute', left: x, top: y, width: 400, height: 260, opacity: o }} viewBox="0 0 400 260">
      {[60, 180].map((yy) => (
        <g key={yy}>
          <line x1={0} y1={yy} x2={150} y2={yy} stroke={C.violet} strokeWidth={8} strokeLinecap="round" />
          <path d={`M 135 ${yy - 18} L 160 ${yy} L 135 ${yy + 18}`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          <text x={180} y={yy} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={56} dominantBaseline="central">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
const Badge: React.FC<{ x: number; y: number; w: number; h: number; start: number; tex: string; size?: number }> = ({ x, y, w, h, start, tex, size = 72 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: GOOD, borderRadius: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 16px 40px rgba(33,196,93,0.35)' }}>
      <Tex tex={tex} size={size} />
    </div>
  );
};

// ---------- question card + answer chips ----------
const CH = [T`\dfrac{1}{3}`, T`\dfrac{2}{3}`, T`\dfrac{3}{4}`, T`\dfrac{4}{5}`, T`\dfrac{5}{6}`];
const Chip: React.FC<{ i: number; x: number; y: number; start: number; glow?: number; w?: number; h?: number }> = ({ i, x, y, start, glow = 0, w = 300, h = 165 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, background: glow > 0 ? 'rgba(33,196,93,0.2)' : C.card, border: `5px solid ${glow > 0 ? GOOD : C.line}`, borderRadius: 22, boxShadow: glow > 0 ? `0 0 ${30 * glow}px rgba(33,196,93,0.6)` : '0 4px 14px rgba(30,40,80,0.07)', ...(glow > 0 ? {} : fadeUp(f, start, 10)) }}>
      <span style={{ fontSize: 48, color: C.muted, fontWeight: 900 }}>{'ABCDE'[i]}</span>
      <Tex tex={CH[i]} size={52} />
    </div>
  );
};
const chipX = (i: number) => 150 + i * 330;
const QCard: React.FC<{ m1?: number; m2?: number; y?: number }> = ({ m1 = 0, m2 = 0, y = 130 }) => (
  <div style={{ position: 'absolute', left: 140, top: y, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 48, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
    <div>Three fair six-sided dice are rolled.</div>
    <div>
      <Mk p={m1}>Given that some two of the dice add up to 7,</Mk>
    </div>
    <div>
      what is the probability that <Mk p={m2}>all three dice show different numbers</Mk>?
    </div>
  </div>
);
const QRow: React.FC<{ y?: number }> = ({ y = 450 }) => (
  <>
    {[0, 1, 2].map((i) => (
      <QDie key={i} x={660 + i * 300 - 0} y={y} size={190} />
    ))}
  </>
);

// ---------- partner chips ----------
const PAIRS: [number, number][] = [[1, 6], [2, 5], [3, 4]];
/** The strip at the top right. `lights[i]` = frame from which chip i is thick/lit; `dim[i]` = opacity. */
const Strip: React.FC<{ start: number; lights?: number[]; dim?: number[] }> = ({ start, lights = [], dim = [] }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: 1040, top: 108, display: 'flex', gap: 12, opacity: o }}>
      {PAIRS.map(([a, b], i) => {
        const lit = lights[i] !== undefined && f >= lights[i];
        return (
          <div key={i} style={{ width: 270, height: 80, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: lit ? `${pc(a)}22` : C.card, border: `${lit ? 8 : 5}px solid ${pc(a)}`, borderRadius: 20, opacity: dim[i] ?? 1 }}>
            <Tex tex={T`\textcolor{${pc(a)}}{${a}+${b}=7}`} size={48} />
          </div>
        );
      })}
    </div>
  );
};

// ---------- scenes ----------
const IntroCards: React.FC<{ y: number; start: number; check?: number }> = ({ y, start, check = 0 }) => {
  const f = useCurrentFrame();
  const p = pop(f, start);
  if (p <= 0.01) return null;
  return (
    <>
      {['More likely?', 'Less likely?'].map((t, i) => (
        <div key={i} style={{ position: 'absolute', left: 340 + i * 680, top: y, width: 560, height: 120, boxSizing: 'border-box', background: C.card, border: `6px solid ${i === 0 && check > 0 ? GOOD : C.violet}`, borderRadius: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontSize: 56, fontWeight: 900, transform: `scale(${p})`, boxShadow: '0 10px 30px rgba(30,40,80,0.10)' }}>
          {t}
          {i === 0 && check > 0 && (
            <svg width={64} height={64} viewBox="0 0 54 54" style={{ opacity: check }}>
              <circle cx={27} cy={27} r={27} fill={GOOD} />
              <path d="M15 28 L24 37 L40 19" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      ))}
    </>
  );
};
const Intro: SceneComponent = ({ scene }) => {
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Note x={260} y={190} w={1400} center size={68} start={-12} color={C.violet}>
        Clue: two of them add to 7
      </Note>
      {[0, 1, 2].map((i) => (
        <QDie key={i} x={560 + i * 300} y={400} size={200} />
      ))}
      <IntroCards y={700} start={l(1, 0.1)} />
    </>
  );
};

const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <QCard m1={ease(f, l(1, 0.1), 14)} m2={ease(f, l(2, 0.1), 14)} />
      <G a={l(0, 0.5)}>
        <QRow y={450} />
      </G>
      {CH.map((_, i) => (
        <Chip key={i} i={i} x={chipX(i)} y={675} start={i < 3 ? l(3, [0.08, 0.38, 0.7][i]) : l(4, i === 3 ? 0.05 : 0.5)} />
      ))}
    </>
  );
};

const Tray: React.FC<{ x: number; y: number; w: number; h: number; color: string; start: number; label: string }> = ({ x, y, w, h, color, start, label }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 14);
  if (p <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `8px solid ${color}`, borderRadius: 36, background: `${color}14`, opacity: p, transform: `translateY(${(1 - p) * 20}px)` }}>
      <div style={{ position: 'absolute', left: 0, top: 18, width: '100%', textAlign: 'center', fontSize: 62, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 130;
  const kx = 280; // dice x in Keep
  const tx = 1180; // dice x in Throw out
  const dy = 520;
  const slide = (start: number) => 1 - ease(f, start, 20);
  const fadeTrays = 1 - ease(f, l(3, 0.05), 14);
  return (
    <>
      <div style={{ position: 'absolute', left: 140, top: 112, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 22, padding: '10px 30px', fontSize: 44, fontWeight: 700, boxShadow: '0 6px 18px rgba(30,40,80,0.08)', textAlign: 'center' }}>
        <Mk p={ease(f, l(1, 0.05), 14)}>Given</Mk> that some two add up to 7: are all three different?
      </div>
      <G a={l(1, 0.3)} b={l(3, 0.05)}>
        <div style={{ opacity: fadeTrays }}>
          <Tray x={100} y={230} w={820} h={600} color={GR} start={l(1, 0.35)} label="Keep" />
          <Tray x={1000} y={230} w={820} h={600} color="#9aa1b1" start={l(1, 0.6)} label="Throw out" />
        </div>
        <div style={{ opacity: ease(f, l(2, 0), 10) }}>
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-slide(l(2, 0.02)) * 120}px)` }}>
            <Stage>
              <Arc x1={kx + S / 2} x2={kx + S + 40 + S / 2} y={dy - 6} h={80} prog={ease(f, l(2, 0.15), 16)} lr={34} />
            </Stage>
            <Die x={kx} y={dy} v={1} size={S} bc={GR} />
            <Die x={kx + S + 40} y={dy} v={6} size={S} bc={GR} />
            <Die x={kx + 2 * (S + 40)} y={dy} v={4} size={S} />
            <X x={100} y={680} w={820} center start={l(2, 0.2)} tex={T`1+6=7`} size={64} />
          </div>
          <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-slide(l(2, 0.55)) * 120}px)`, opacity: ease(f, l(2, 0.55), 10) }}>
            <Die x={tx} y={dy} v={1} size={S} bc="#9aa1b1" />
            <Die x={tx + S + 40} y={dy} v={2} size={S} bc="#9aa1b1" />
            <Die x={tx + 2 * (S + 40)} y={dy} v={3} size={S} bc="#9aa1b1" />
            <X x={1000} y={650} w={820} center start={l(2, 0.65)} tex={T`1+2=3,\;1+3=4`} size={56} />
            <X x={1000} y={730} w={820} center start={l(2, 0.72)} tex={T`2+3=5`} size={56} />
            <Tag x={1340} y={410} start={l(2, 0.75)} color="#9aa1b1" size={44}>
              no 7
            </Tag>
          </div>
        </div>
      </G>
      <G a={l(3, 0.05)}>
        <Box x={300} y={260} w={1320} h={170} start={l(3, 0.1)} color={GR}>
          <Tex tex={T`\text{kept rolls}=\;?`} size={72} />
        </Box>
        <Box x={300} y={500} w={1320} h={170} start={l(3, 0.5)} color={BL}>
          <Tex tex={T`\text{kept and all different}=\;?`} size={72} />
        </Box>
      </G>
    </>
  );
};

const Try1: SceneComponent = ({ scene }) => (
  <>
    <QCard />
    <G>{[0, 1, 2].map((i) => <QDie key={i} x={400 + i * 300} y={440} size={190} />)}</G>
    {CH.map((_, i) => (
      <Chip key={i} i={i} x={150 + i * 265 - 50} y={675} start={-10} w={250} />
    ))}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1640px 838px' }}>
      <Countdown scene={scene} seconds={5} x={1640} y={600} tick={TICK} />
    </div>
  </>
);

// ---------- solution 1 ----------
const BigChips: React.FC<{ starts: number[]; b: number }> = ({ starts, b }) => {
  const f = useCurrentFrame();
  const fade = 1 - ease(f, b, 10);
  return (
    <>
      {PAIRS.map(([a, bb], i) => {
        const p = pop(f, starts[i]);
        if (p <= 0.01 || fade <= 0) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: 180 + i * 540, top: 220, width: 480, height: 140, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', background: C.card, border: `8px solid ${pc(a)}`, borderRadius: 30, opacity: fade, transform: `scale(${p})`, boxShadow: '0 8px 22px rgba(30,40,80,0.10)' }}>
            <Tex tex={T`\textcolor{${pc(a)}}{${a}+${bb}=7}`} size={76} />
          </div>
        );
      })}
    </>
  );
};
const Partners: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const x0 = 695;
  const S = 150;
  const sp = ease(f, l(2, 0.15), 18);
  const head = (x: number, dashed: boolean, text: string, start: number) => (
    <Box x={x} y={620} w={640} h={130} start={start} color={dashed ? GR : BL} dashed={dashed} size={56}>
      {text}
    </Box>
  );
  return (
    <>
      <BigChips starts={[l(0, 0.12), l(0, 0.4), l(0, 0.62)]} b={l(1, 0)} />
      <G b={l(1, 0)}>
        <Note x={260} y={420} w={1400} center size={64} start={l(0, 0.78)} color={C.violet}>
          partners
        </Note>
      </G>
      <Strip start={l(1, 0)} />
      <G a={l(1, 0.05)}>
        <Die x={x0} y={330} v={1} size={S} bc={GR} />
        <Die x={x0 + 190} y={330} v={6} size={S} bc={GR} />
        <QDie x={x0 + 380} y={330} size={S} bc="#333" />
        {sp > 0 && (
          <svg style={{ position: 'absolute', inset: 0, opacity: sp }} width={1920} height={1080} viewBox="0 0 1920 1080">
            <path d={`M ${x0 + 455} 500 Q ${x0 + 455} 580 ${500 + 320} 618`} fill="none" stroke={BL} strokeWidth={7} strokeLinecap="round" />
            <path d={`M ${x0 + 455} 500 Q ${x0 + 455} 580 ${1240} 618`} fill="none" stroke={GR} strokeWidth={7} strokeLinecap="round" strokeDasharray="4 14" />
          </svg>
        )}
      </G>
      {head(180, false, 'new number', l(2, 0.3))}
      {head(1100, true, 'a copy', l(2, 0.5))}
    </>
  );
};

const ColHead: React.FC<{ start: number }> = ({ start }) => (
  <Box x={160} y={200} w={500} h={80} start={start} color={BL} size={44}>
    new number
  </Box>
);
const Different: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = [510, 690, 870, 1050, 1230, 1410];
  const rows: [number, number, number[]][] = [[1, 6, [2, 3, 4, 5]], [2, 5, [1, 3, 4, 6]], [3, 4, [1, 2, 5, 6]]];
  const orders = [[1, 6, 4], [1, 4, 6], [6, 1, 4], [6, 4, 1], [4, 1, 6], [4, 6, 1]];
  return (
    <>
      <Strip start={-10} lights={[l(0, 0.12), l(0, 0.4), l(0, 0.62)]} />
      <G b={l(5, 0)}>
        <ColHead start={-10} />
        <Note x={760} y={205} w={600} size={56} start={l(0, 0.72)} color={C.violet}>
          3 ways
        </Note>
      </G>
      <G a={l(1, 0)} b={l(2, 0.05)}>
        {cx.map((c, i) => (
          <Tile key={i} x={c - 55} y={350} v={i + 1} size={110} ring={i >= 1 && i <= 4 ? BL : undefined} cross={i === 0 || i === 5 ? ease(f, l(1, 0.25), 10) : 0} />
        ))}
        <Note x={1520} y={372} w={300} size={58} start={l(1, 0.6)} color={BL}>
          4 left
        </Note>
        <Note x={260} y={500} w={1400} center size={48} start={l(1, 0.1)} color={C.muted}>
          pair 1 + 6 is already used
        </Note>
      </G>
      <G a={l(2, 0)} b={l(3, 0)}>
        {rows.map(([a, b, rest], i) => (
          <X key={i} x={300} y={320 + i * 120} start={l(2, 0.1 + i * 0.12)} size={64} tex={T`${tc(a)},${tc(b)}\ +\ \{${rest.join(',\\,')}\}`} />
        ))}
        <X x={300} y={700} start={l(2, 0.62)} tex={T`3\times4=12\text{ sets}`} size={76} color={BL} />
      </G>
      <G a={l(3, 0)} b={l(4, 0)}>
        {[1, 6, 2].map((v, i) => (
          <Die key={i} x={585 + i * 190} y={330} v={v} size={150} bc={pc(v)} o={ease(f, l(3, 0.1 + i * 0.05), 8)} />
        ))}
        <div style={{ position: 'absolute', left: 585 + 3 * 190, top: 330, width: 150, height: 150, boxSizing: 'border-box', border: `8px dashed ${RD}`, borderRadius: 26, opacity: ease(f, l(3, 0.2), 10) }} />
        {[1, 6, 2, 5].map((v, i) => (
          <X key={i} x={585 + i * 190 + 50} y={500} start={l(3, 0.25 + i * 0.05)} tex={tc(v)} size={64} />
        ))}
        <Note x={260} y={620} w={1400} center size={60} start={l(3, 0.5)} color={RD}>
          4 numbers, only 3 dice
        </Note>
      </G>
      <G a={l(4, 0)} b={l(5, 0)}>
        {orders.map((o, i) => (
          <X key={i} x={330 + (i % 2) * 650} y={300 + Math.floor(i / 2) * 100} start={l(4, 0.08 + i * 0.07)} size={64} tex={T`(${o.map(tc).join(',')})`} />
        ))}
        <X x={260} y={640} w={1400} center start={l(4, 0.55)} tex={T`3\times2\times1=6`} size={84} color={C.violet} />
      </G>
      <G a={l(5, 0)}>
        <X x={260} y={300} w={1400} center start={l(5, 0.05)} tex={T`12\times6=72`} size={104} />
        <Box x={160} y={520} w={760} h={190} start={l(5, 0.45)} color={BL}>
          <span style={{ fontSize: 48 }}>new number</span>
          <Tex tex={T`72`} size={96} />
        </Box>
        <Box x={1000} y={520} w={760} h={190} start={l(5, 0.45)} color={GR} dashed fill="rgba(255,255,255,0.4)">
          <span style={{ fontSize: 48 }}>a copy</span>
          <Tex tex={T`?`} size={96} color={C.muted} />
        </Box>
      </G>
    </>
  );
};

const Columns: React.FC<{ a: string; b: string; start: number; bVal: number }> = ({ a, b, start, bVal }) => (
  <>
    <Box x={160} y={725} w={760} h={110} start={start} color={BL} size={46}>
      new number
      <Tex tex={a} size={72} />
    </Box>
    <Box x={1000} y={725} w={760} h={110} start={bVal} color={GR} dashed size={46}>
      a copy
      <Tex tex={b} size={72} color={bVal < 1e6 ? C.ink : C.muted} />
    </Box>
  </>
);
const Copy: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const S = 140;
  const x0 = 710;
  const rows = [[1, 1, 6], [2, 2, 5], [3, 3, 4], [4, 4, 3], [5, 5, 2], [6, 6, 1]];
  const step = f < l(2, 0.3) ? 0 : f < l(2, 0.58) ? 1 : 2; // the partner steps (no tween): die 1, die 2, die 3
  const orders = [[6, 1, 1], [1, 6, 1], [1, 1, 6]];
  return (
    <>
      <Strip start={-10} />
      <Columns a={T`72`} b={f >= l(3, 0.45) ? T`18` : T`?`} start={-10} bVal={f >= l(3, 0.45) ? l(3, 0.45) : FAR} />
      <G a={0} b={l(1, 0)}>
        <Stage>
          <Arc x1={x0 + S / 2} x2={x0 + 2 * (S + 40) + S / 2} y={374} h={110} prog={ease(f, l(0, 0.35), 18)} lr={36} />
        </Stage>
        <Die x={x0} y={380} v={1} size={S} bc={GR} />
        <Die x={x0 + S + 40} y={380} v={1} size={S} bc={GR} dashed />
        <Die x={x0 + 2 * (S + 40)} y={380} v={6} size={S} bc={GR} />
        <Note x={x0 + S + 40 - 50} y={540} w={240} center size={46} start={l(0, 0.55)} color={GR}>
          a copy
        </Note>
      </G>
      <G a={l(1, 0)} b={l(2, 0)}>
        {rows.map((r, i) => (
          <X key={i} x={400 + (i % 3) * 400} y={300 + Math.floor(i / 3) * 110} start={l(1, 0.1 + i * 0.1)} size={68} tex={T`${r.map(tc).join(',')}`} />
        ))}
        <X x={260} y={560} w={1400} center start={l(1, 0.62)} tex={T`6\text{ choices}`} size={72} color={C.violet} />
      </G>
      <G a={l(2, 0)} b={l(3, 0)}>
        {[0, 1, 2].map((i) => (
          <Die key={i} x={500 + i * 220} y={290} v={orders[step][i]} size={130} bc={GR} dashed={i < 2 && orders[step][i] === 1 && !(step === 2 && i === 2)} />
        ))}
        {orders.map((o, i) => (
          <X key={i} x={1230} y={280 + i * 100} start={l(2, 0.3 + i * 0.28)} size={60} tex={T`(${o.map(tc).join(',')})`} />
        ))}
        <X x={260} y={560} w={1400} center start={l(2, 0.8)} tex={T`3\text{ choices}`} size={72} color={C.violet} />
      </G>
      <G a={l(3, 0)}>
        <X x={260} y={380} w={1400} center start={l(3, 0.1)} tex={T`6\times3=18`} size={120} />
      </G>
    </>
  );
};

const Total: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const bx = 260;
  const bp = ease(f, l(0, 0.05), 20);
  return (
    <>
      <div style={{ position: 'absolute', left: bx, top: 120, width: 1120 * bp, height: 120, background: BL, borderRadius: '22px 0 0 22px', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Tex tex={T`72`} size={72} color="#fff" />
      </div>
      <div style={{ position: 'absolute', left: bx + 1120, top: 120, width: 280 * bp, height: 120, boxSizing: 'border-box', border: `7px dashed ${GR}`, background: `${GR}22`, borderRadius: '0 22px 22px 0', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <Tex tex={T`18`} size={72} color={GR} />
      </div>
      <X x={260} y={255} w={1400} center start={l(0, 0.4)} tex={T`72+18=90`} size={84} />
      <G a={l(1, 0)}>
        <X x={340} y={380} start={l(1, 0.05)} tex={T`\dfrac{72}{90}`} size={96} />
        <DivArrows x={660} y={380} label="÷ 18" o={ease(f, l(1, 0.55), 12)} />
      </G>
      <Badge x={1070} y={385} w={600} h={240} start={l(2, 0.25)} tex={T`=\dfrac{4}{5}`} />
      {CH.map((_, i) => (
        <Chip key={i} i={i} x={chipX(i)} y={675} start={-10} glow={i === 3 ? ease(f, l(2, 0.3), 12) : 0} />
      ))}
      <Sequence from={l(2, 1.0)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

const Track: React.FC<{ y: number; frac: number; label: string; color: string }> = ({ y, frac, label, color }) => (
  <>
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400, height: 60, boxSizing: 'border-box', background: '#eef0f5', border: `4px solid ${C.line}`, borderRadius: 16 }} />
    <div style={{ position: 'absolute', left: 260, top: y, width: 1400 * frac, height: 60, background: color, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 18, color: '#fff', fontSize: 44, fontWeight: 900 }}>
      {frac > 0.15 ? label : ''}
    </div>
  </>
);
const Guess: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const f1 = 0.56 * ease(f, l(1, 0.55), 30);
  const f2 = 0.8 * ease(f, l(2, 0.45), 30);
  return (
    <>
      <IntroCards y={115} start={-10} check={ease(f, l(2, 0.75), 12)} />
      <X x={260} y={250} start={l(0, 0.2)} tex={T`\text{no clue: }6\times6\times6=216`} size={64} />
      <G a={l(1, 0)}>
        {[6, 5, 4].map((n, i) => (
          <div key={i}>
            <QDie x={260 + i * 130} y={345} size={100} o={ease(f, l(1, 0.05 + i * 0.18), 10)} />
            <Note x={260 + i * 130} y={450} w={100} center size={52} start={l(1, 0.1 + i * 0.18)} color={C.violet}>
              {n}
            </Note>
          </div>
        ))}
        <X x={720} y={355} start={l(1, 0.5)} tex={T`6\times5\times4=120\quad\dfrac{120}{216}\approx56\%`} size={64} />
        <Track y={525} frac={f1} label={`${Math.round(f1 * 100)}%`} color={GREY} />
      </G>
      <G a={l(2, 0)}>
        <X x={260} y={600} start={l(2, 0.1)} tex={T`\text{with the clue: }\dfrac{4}{5}=80\%`} size={64} />
        <Track y={775} frac={f2} label={`${Math.round(f2 * 100)}%`} color={GOOD} />
      </G>
    </>
  );
};

// ---------- solution 2 ----------
const Zoom: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = [510, 690, 870, 1050, 1230, 1410];
  return (
    <>
      <Strip start={-10} lights={[0]} dim={[1, 0.3, 0.3]} />
      {cx.map((c, i) => (
        <Tile key={i} x={c - 55} y={240} v={i + 1} size={110} ring={i === 0 || i === 5 ? GR : BL} o={ease(f, l(0, 0.1 + i * 0.08), 10)} />
      ))}
      <Note x={100} y={160} w={400} size={40} start={l(0, 0.4)} color={C.muted}>
        the 3rd number
      </Note>
      {[1, 2, 3, 4].map((i) => (
        <DotCol key={i} cx={cx[i]} y={400} n={6} start={l(1, 0.35 + (i - 1) * 0.06)} r={12} gap={30} />
      ))}
      {[0, 5].map((i) => (
        <DotCol key={i} cx={cx[i]} y={400} n={3} start={l(2, 0.3 + (i ? 0.06 : 0))} color={GR} r={12} gap={30} />
      ))}
      <Note x={100} y={480} w={330} size={40} start={l(1, 0.3)} color={C.muted}>
        dot = a roll
      </Note>
      <G a={l(1, 0.5)} b={l(3, 0)}>
        <X x={400} y={640} start={l(1, 0.55)} tex={T`4\times6=24`} size={72} color={BL} />
        <X x={1050} y={640} start={l(2, 0.55)} tex={T`2\times3=6`} size={72} color={GR} />
      </G>
      <G a={l(3, 0)}>
        <X x={560} y={590} start={l(3, 0.15)} tex={T`\dfrac{24}{30}=\dfrac{4}{5}`} size={88} />
      </G>
    </>
  );
};
const All: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <Strip start={-10} lights={[0, 0, 0]} />
      {PAIRS.map(([a, b], i) => (
        <Box key={i} x={140 + i * 580} y={200} w={520} h={220} start={l(0, 0.1 + i * 0.3)} color={pc(a)} fill={`${pc(a)}14`}>
          <div>
            <Tex tex={T`\textcolor{${pc(a)}}{${a}\ \&\ ${b}}`} size={60} />
            <div style={{ marginTop: 6 }}>
              <Tex tex={T`24\text{ of }30`} size={72} />
            </div>
          </div>
        </Box>
      ))}
      <X x={260} y={460} w={1400} center start={l(1, 0.2)} tex={T`72\text{ of }90=\dfrac{4}{5}`} size={88} />
      <Box x={360} y={710} w={1200} start={l(2, 0.3)} color={C.violet} size={56}>
        Same in every case? Solve just one.
      </Box>
      {f < 0 && null}
    </>
  );
};

// ---------- traps ----------
const TrapCard: React.FC<{ letter: string; a: number; b?: number; h?: number; children: React.ReactNode }> = ({ letter, a, b = FAR, h = 700, children }) => (
  <G a={a} b={b}>
    <div style={{ position: 'absolute', left: 100, top: 130, width: 1720, height: h, boxSizing: 'border-box', background: '#fff6f6', border: `7px solid ${RD}`, borderRadius: 36, boxShadow: '0 10px 30px rgba(239,67,67,0.12)' }} />
    <div style={{ position: 'absolute', left: 140, top: 150, width: 100, height: 100, borderRadius: '50%', background: RD, color: '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{letter}</div>
    {children}
  </G>
);
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cx = [510, 690, 870, 1050, 1230, 1410];
  const orders6 = [[1, 6, 4], [1, 4, 6], [6, 1, 4], [6, 4, 1], [4, 1, 6], [4, 6, 1]];
  const orders3 = [[1, 1, 6], [1, 6, 1], [6, 1, 1]];
  const counts = [3, 6, 6, 6, 6, 3];
  return (
    <>
      <TrapCard letter="B" a={0} b={l(3, 0)} h={700}>
        <G b={l(2, 0)}>
          {cx.map((c, i) => (
            <Tile key={i} x={c - 50} y={170} v={i + 1} size={100} ring={i >= 1 && i <= 4 ? BL : undefined} o={ease(f, l(0, 0.3 + i * 0.05), 10)} />
          ))}
          {counts.map((n, i) => (
            <DotCol key={i} cx={cx[i]} y={310} n={n} start={l(1, 0.55 + i * 0.05)} color={i === 0 || i === 5 ? GR : BL} r={11} gap={30} />
          ))}
          <X x={300} y={560} start={l(0, 0.55)} tex={T`\dfrac{4}{6}=\dfrac{2}{3}`} size={84} />
          <Tag x={900} y={600} start={l(1, 0.3)} color={RD} size={50}>
            not equally likely
          </Tag>
        </G>
        <G a={l(2, 0)}>
          <X x={300} y={170} start={l(2, 0.1)} tex={T`${tc(1)},${tc(6)},${tc(4)}:\ 6\text{ orders}`} size={64} />
          {orders6.map((o, i) => (
            <X key={i} x={300 + (i % 2) * 330} y={290 + Math.floor(i / 2) * 90} start={l(2, 0.2 + i * 0.05)} size={56} tex={T`(${o.map(tc).join(',')})`} />
          ))}
          <X x={1060} y={170} start={l(2, 0.62)} tex={T`${tc(1)},${tc(6)},${tc(1)}:\ 3\text{ orders}`} size={64} />
          {orders3.map((o, i) => (
            <X key={i} x={1060} y={290 + i * 90} start={l(2, 0.72 + i * 0.05)} size={56} tex={T`(${o.map(tc).join(',')})`} />
          ))}
        </G>
      </TrapCard>
      <TrapCard letter="A" a={l(3, 0)} b={l(4, 0)} h={600}>
        <X x={300} y={170} start={l(3, 0.1)} tex={T`\dfrac{72}{216}=\dfrac{1}{3}`} size={90} />
        <svg style={{ position: 'absolute', inset: 0, opacity: ease(f, l(3, 0.35), 10) }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <line x1={290} y1={375} x2={480} y2={325} stroke={RD} strokeWidth={10} strokeLinecap="round" />
        </svg>
        <Tag x={300} y={440} start={l(3, 0.4)} color={RD} size={50}>
          216 = all rolls
        </Tag>
        <Box x={1050} y={330} w={560} start={l(3, 0.62)} color={GR} size={56}>
          kept: 90
        </Box>
      </TrapCard>
      <TrapCard letter="E" a={l(4, 0)} b={l(5, 0)} h={640}>
        {cx.map((c, i) => (
          <Tile key={i} x={c - 55} y={190} v={i + 1} size={110} ring={i >= 1 ? BL : undefined} cross={i === 0 ? ease(f, l(4, 0.76), 10) : 0} />
        ))}
        <Tag x={cx[5] - 150} y={330} start={l(4, 0.9)} color={RD} size={44}>
          still a copy!
        </Tag>
        <X x={300} y={430} start={l(4, 0.12)} tex={T`\dfrac{5}{6}`} size={96} />
        <Tag x={620} y={500} start={l(4, 0.62)} color={RD} size={50}>
          not equally likely
        </Tag>
      </TrapCard>
      <TrapCard letter="C" a={l(5, 0)} h={640}>
        <X x={300} y={190} start={l(5, 0.2)} tex={T`\dfrac{3}{4}\times90=67.5`} size={96} />
        <G a={l(6, 0)}>
          <Die x={1100} y={330} v={4} size={240} clip={0.5} />
          <Cross x={1100} y={330} size={240} start={l(6, 0.3)} />
          <Tag x={1000} y={600} start={l(6, 0.4)} color={RD} size={50}>
            half a roll?
          </Tag>
        </G>
      </TrapCard>
    </>
  );
};

// ---------- variant ----------
const Octa: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => {
  const k = s * 0.3;
  const pts = [[k, 0], [s - k, 0], [s, k], [s, s - k], [s - k, s], [k, s], [0, s - k], [0, k]].map((p) => p.join(',')).join(' ');
  return (
    <svg style={{ position: 'absolute', left: x, top: y }} width={s} height={s} viewBox={`-5 -5 ${s + 10} ${s + 10}`}>
      <polygon points={pts} fill="#fff" stroke="#333" strokeWidth={5} strokeLinejoin="round" />
      <text x={s / 2} y={s / 2} fill={C.violet} fontFamily={NUNITO} fontWeight={900} fontSize={s * 0.6} textAnchor="middle" dominantBaseline="central">
        ?
      </text>
    </svg>
  );
};
const VCard: React.FC<{ m1?: number; m2?: number; y?: number }> = ({ m1 = 0, m2 = 0, y = 130 }) => (
  <div style={{ position: 'absolute', left: 140, top: y, width: 1640, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '22px 36px', fontSize: 50, fontWeight: 700, lineHeight: 1.35, boxShadow: '0 8px 24px rgba(30,40,80,0.08)' }}>
    <div>
      Three fair <Mk p={m1}>8-sided</Mk> dice (1 to 8).
    </div>
    <div>
      Given that some two add up to <Mk p={m2}>9</Mk>,
    </div>
    <div>P(all three different) = ?</div>
  </div>
);
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  return (
    <>
      <VCard m1={ease(f, l(0, 0.55), 14)} m2={ease(f, l(1, 0.5), 14)} />
      {[0, 1, 2].map((i) => (
        <Octa key={i} x={620 + i * 270} y={500} s={210} />
      ))}
    </>
  );
};
const Try2: SceneComponent = ({ scene }) => (
  <>
    <VCard m1={1} m2={1} />
    {[0, 1, 2].map((i) => (
      <Octa key={i} x={300 + i * 270} y={500} s={210} />
    ))}
    <div style={{ position: 'absolute', inset: 0, transform: 'scale(0.85)', transformOrigin: '1500px 838px' }}>
      <Countdown scene={scene} seconds={5} x={1500} y={600} tick={TICK} />
    </div>
  </>
);
const VAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const cols = [BL, GR, PU, AM];
  const ps = [[1, 8], [2, 7], [3, 6], [4, 5]];
  return (
    <>
      {ps.map(([a, b], i) => (
        <Box key={i} x={140 + i * 420} y={125} w={380} h={100} start={l(0, 0.1 + i * 0.2)} color={cols[i]} size={50}>
          <Tex tex={T`\textcolor{${cols[i]}}{${a}+${b}}`} size={60} />
        </Box>
      ))}
      <X x={230} y={260} start={l(1, 0.1)} tex={T`4`} size={92} />
      <X x={480} y={260} start={l(1, 0.4)} tex={T`\times\,6`} size={92} />
      <X x={1000} y={260} start={l(1, 0.55)} tex={T`\times\,6`} size={92} />
      <X x={1400} y={260} start={l(1, 0.74)} tex={T`=144`} size={92} />
      <Note x={130} y={375} w={250} center size={42} start={l(1, 0.2)} color={C.muted}>
        pairs
      </Note>
      <Note x={385} y={375} w={440} center size={42} start={l(1, 0.5)} color={C.muted}>
        new numbers (8 − 2)
      </Note>
      <Note x={975} y={375} w={300} center size={42} start={l(1, 0.57)} color={C.muted}>
        orders
      </Note>
      <X x={160} y={450} start={l(2, 0.3)} tex={T`8\times3=24`} size={84} />
      <X x={900} y={450} start={l(3, 0.2)} tex={T`144+24=168`} size={84} />
      <X x={300} y={595} start={l(4, 0.05)} tex={T`\dfrac{144}{168}`} size={88} />
      <DivArrows x={620} y={595} label="÷ 24" o={ease(f, l(4, 0.3), 12)} />
      <Badge x={1050} y={590} w={560} h={230} start={l(4, 0.88)} tex={T`=\dfrac{6}{7}`} />
      <Sequence from={l(4, 1.0)} durationInFrames={60} layout="none">
        <Audio src={CHIME} volume={0.3} />
      </Sequence>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const l = (i: number, t = 0) => at(scene, i, t);
  const bx = 260;
  const lit = ease(f, l(1, 0.1), 14);
  return (
    <>
      <G b={l(2, 0)}>
        <svg style={{ position: 'absolute', inset: 0, opacity: ease(f, l(0, 0.15), 12) }} width={1920} height={1080} viewBox="0 0 1920 1080">
          <path d={`M ${bx} 330 L ${bx} 300 L ${bx + 1400} 300 L ${bx + 1400} 330`} fill="none" stroke={C.violet} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <X x={260} y={190} w={1400} center start={l(0, 0.1)} tex={T`90=\text{new total}`} size={80} color={C.violet} />
        <div style={{ position: 'absolute', left: bx, top: 350, width: 1120, height: 120, background: BL, opacity: 1 - 0.0 * lit, borderRadius: '22px 0 0 22px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: lit > 0.1 ? `0 0 ${40 * lit}px ${BL}` : undefined }}>
          <Tex tex={T`72`} size={72} color="#fff" />
        </div>
        <div style={{ position: 'absolute', left: bx + 1120, top: 350, width: 280, height: 120, boxSizing: 'border-box', border: `7px dashed ${GR}`, background: `${GR}22`, borderRadius: '0 22px 22px 0', opacity: 1 - 0.65 * lit, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Tex tex={T`18`} size={72} color={GR} />
        </div>
        <Note x={bx} y={490} w={1120} center size={50} start={l(1, 0.15)} color={BL}>
          what we want
        </Note>
        {[6, 3].map((n, i) => (
          <DotCol key={i} cx={620 + i * 120} y={580} n={n} start={l(1, 0.5 + i * 0.1)} color={i ? GR : BL} r={12} gap={34} />
        ))}
        <Note x={800} y={600} w={900} size={50} start={l(1, 0.6)} color={C.muted}>
          equally likely rolls
        </Note>
      </G>
      <SignOff start={at(scene, 2, 0.1)} text="Keep exploring!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Try1,
  'sol1-partners': Partners,
  'sol1-different': Different,
  'sol1-copy': Copy,
  'sol1-total': Total,
  'sol1-guess': Guess,
  'sol2-zoom': Zoom,
  'sol2-all': All,
  traps: Traps,
  variant: Variant,
  try2: Try2,
  'variant-answer': VAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): dice 1 and 6 with green borders joined by a "7" arc, a third die with "?".
export const Thumb: React.FC = () => {
  const S = 168;
  const gap = 28;
  const x0 = 24;
  const y0 = 300;
  const cx = (i: number) => x0 + i * (S + gap) + S / 2;
  return (
    <ThumbFrame chip="AMC 10 Practice" lines={['Does the', 'clue', <span key="a" style={{ color: C.red }}>help?</span>]}>
      <div style={{ position: 'relative', width: 620, height: 640 }}>
        <svg viewBox="0 0 620 640" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <Arc x1={cx(0)} x2={cx(1)} y={y0 - 4} h={110} lr={50} w={15} color={GR} />
        </svg>
        <Die x={x0} y={y0} v={1} size={S} bc={GR} />
        <Die x={x0 + S + gap} y={y0} v={6} size={S} bc={GR} />
        <QDie x={x0 + 2 * (S + gap)} y={y0} size={S} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
