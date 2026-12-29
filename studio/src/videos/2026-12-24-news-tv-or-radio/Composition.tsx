import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-24-news-tv-or-radio';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = '#0cc281';
const PUR = '#7b61ff';
const AMB = '#f5a524';
const RED = '#ef4343';
const OK = '#21c45d';
const MET = '#8d9ab3';
const ACT = [TEAL, PUR, AMB];
const NAMES = ['news', 'TV', 'radio'];
const CHOICES = ['30', '40', '50', '60', '90'];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws if the phrase isn't spoken there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const tk = toks(phrase);
  let seen = 0;
  for (let k = 0; k + tk.length <= ws.length; k++) {
    if (tk.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const tc = (c: string, s: string | number) => T`\textcolor{${c}}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: { at: number; fillAt: number; value: string } }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF, box,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.8), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor && !box ? lastColor : color} /> : t}
        </span>
      ))}
      {box && (
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: size * 1.9, height: size * 1.25, boxSizing: 'border-box', borderRadius: 18, border: `5px dashed ${f >= box.fillAt ? OK : MET}`, background: f >= box.fillAt ? 'rgba(33,196,93,0.14)' : 'transparent', opacity: ease(f, box.at, 8), color: OK, fontSize: size * 1.05, fontWeight: 900 }}>
          {f >= box.fillAt ? <span style={{ transform: `scale(${Math.min(1.1, pop(f, box.fillAt))})` }}>{box.value}</span> : ''}
        </span>
      )}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center && !w ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

const Card: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = RED }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />;
};

/** A group that fades in at `from` and out at `to`. */
const Win: React.FC<{ from?: number; to?: number; children: React.ReactNode }> = ({ from = 0, to = INF, children }) => {
  const f = useCurrentFrame();
  if (f < from - 1 || f >= to) return null;
  const o = ease(f, from, 10) * (1 - ease(f, to - 8, 8));
  return <div style={{ position: 'absolute', inset: 0, opacity: o }}>{children}</div>;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the three-circle Venn (equal circles, symmetric, never sized by count) ----------
const R0 = 210;
const OFF: [number, number][] = [[-140, -80], [140, -80], [0, 160]];
const LENS: [number, number][] = [[0, 1], [0, 2], [1, 2]]; // news+TV, news+radio, TV+radio
const THIRD = [2, 1, 0]; // the circle that is not in the lens
const REG = { n: [-231, -132], t: [231, -132], r: [0, 266], nt: [0, -150], nr: [-121, 70], tr: [121, 70], c: [0, 0] } as const;
const PLAB: [number, number][] = [[0, -330], [-300, 165], [300, 165]]; // pair-count labels, outside the circles
const PTIP: [number, number][] = [[0, -236], [-206, 119], [206, 119]]; // each leader ends at the outer tip of the WHOLE lens (the count includes the centre)
type RegKey = keyof typeof REG;
type Glow = { pair?: 0 | 1 | 2; center?: boolean; a: number; e?: number };
type Hatch = { pair: 0 | 1 | 2; a: number; e?: number; ang: 45 | -45; lift?: number };
type Reg = { k: RegKey; t: string; a: number; e?: number; c?: string; sz?: number };
type VennProps = {
  cx: number; cy: number; s: number; uid: string;
  names?: string[]; nameAt?: number[]; sizes?: [string, number][];
  dim?: [number, number, number?][]; pairs?: [string, number, number?][]; center?: [string, number];
  q?: { a: number; glow?: number; e?: number }; glow?: Glow[]; hatch?: Hatch[]; reg?: Reg[]; end?: number; lead?: boolean;
};
const Venn: React.FC<VennProps> = ({ cx, cy, s, uid, names = NAMES, nameAt = [], sizes = [], dim = [], pairs = [], center, q, glow = [], hatch = [], reg = [], end = INF, lead = true }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s] as [number, number]);
  const dimP = (i: number) => dim.filter(([c]) => c === i).reduce((m, [, a, e]) => Math.max(m, ease(f, a, 12) * (1 - ease(f, e ?? INF, 12))), 0);
  const lab = (i: number) => {
    if (i === 0) return { left: cx - 360 * s - 240, top: cy - 190 * s - 62, align: 'right' as const };
    if (i === 1) return { left: cx + 360 * s, top: cy - 190 * s - 62, align: 'left' as const };
    return { left: cx + 240 * s, top: cy + 290 * s - 62, align: 'left' as const };
  };
  const sw = Math.max(4, 7 * s);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - ease(f, end - 8, 8) }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <defs>
          {pos.map(([px, py], i) => <clipPath key={i} id={`${uid}-c${i}`}><circle cx={px} cy={py} r={R} /></clipPath>)}
          {([45, -45] as const).map((a) => (
            <pattern key={a} id={`${uid}-h${a}`} width={20} height={20} patternUnits="userSpaceOnUse" patternTransform={`rotate(${a})`}>
              <line x1={0} y1={0} x2={0} y2={20} stroke={RED} strokeWidth={7} />
            </pattern>
          ))}
          {hatch.map((h, k) => {
            const t3 = THIRD[h.pair];
            return (
              <mask key={k} id={`${uid}-m${k}`} maskUnits="userSpaceOnUse" x={0} y={0} width={1920} height={1080}>
                <rect x={0} y={0} width={1920} height={1080} fill="#fff" />
                <circle cx={pos[t3][0]} cy={pos[t3][1]} r={R} fill="#000" opacity={h.lift === undefined ? 0 : ease(f, h.lift, 14)} />
              </mask>
            );
          })}
        </defs>
        {pos.map(([px, py], i) => {
          const d = dimP(i);
          return <circle key={i} cx={px} cy={py} r={R} fill={d > 0.5 ? MET : ACT[i]} fillOpacity={0.2 - 0.14 * d} stroke={d > 0.5 ? MET : ACT[i]} strokeOpacity={1 - 0.6 * d} strokeWidth={sw} />;
        })}
        {glow.map((g, k) => {
          const p = ease(f, g.a, 10) * (1 - ease(f, g.e ?? g.a + 50, 10));
          if (p <= 0) return null;
          if (g.center) {
            return (
              <g key={k} clipPath={`url(#${uid}-c0)`}><g clipPath={`url(#${uid}-c1)`}><circle cx={pos[2][0]} cy={pos[2][1]} r={R} fill="#ffd23f" fillOpacity={0.8 * p} /></g></g>
            );
          }
          const [a, b] = LENS[g.pair ?? 0];
          return (
            <g key={k} clipPath={`url(#${uid}-c${a})`}><circle cx={pos[b][0]} cy={pos[b][1]} r={R} fill="#ffd23f" fillOpacity={0.6 * p} /></g>
          );
        })}
        {hatch.map((h, k) => {
          const p = ease(f, h.a, 10) * (1 - ease(f, h.e ?? INF, 10));
          if (p <= 0) return null;
          const [a, b] = LENS[h.pair];
          return (
            <g key={k} clipPath={`url(#${uid}-c${a})`}>
              <g clipPath={`url(#${uid}-c${b})`} mask={`url(#${uid}-m${k})`}>
                <rect x={0} y={0} width={1920} height={1080} fill={`url(#${uid}-h${h.ang})`} opacity={0.5 * p} />
              </g>
            </g>
          );
        })}
        {lead && pairs.map(([, a, e], i) => {
          const o = ease(f, a, 10) * (1 - ease(f, (e ?? INF) - 8, 8));
          return <line key={i} x1={cx + PLAB[i][0] * s} y1={cy + PLAB[i][1] * s} x2={cx + PTIP[i][0] * s} y2={cy + PTIP[i][1] * s} stroke={MET} strokeWidth={5} strokeLinecap="round" opacity={o} />;
        })}
        {lead && pairs.map(([, a, e], i) => {
          const o = ease(f, a, 10) * (1 - ease(f, (e ?? INF) - 8, 8));
          return <circle key={i} cx={cx + PTIP[i][0] * s} cy={cy + PTIP[i][1] * s} r={9} fill={MET} opacity={o} />;
        })}
      </svg>
      {pos.map((_, i) => {
        const L = lab(i);
        const nm = ease(f, nameAt[i] ?? INF, 10);
        const nu = sizes[i] ? ease(f, sizes[i][1], 10) : 0;
        return (
          <div key={i} style={{ position: 'absolute', left: L.left, top: L.top, width: 240, textAlign: L.align, lineHeight: 1.12, opacity: 1 - 0.55 * dimP(i) }}>
            <div style={{ fontSize: 52, fontWeight: 900, color: ACT[i], opacity: nm }}>{names[i]}</div>
            {sizes[i] && <div style={{ fontSize: 60, fontWeight: 900, color: C.ink, opacity: nu, transform: `translateY(${(1 - nu) * 10}px)` }}>{sizes[i][0]}</div>}
          </div>
        );
      })}
      {pairs.map(([t, a, e], i) => {
        const o = ease(f, a, 10) * (1 - ease(f, (e ?? INF) - 8, 8));
        return (
          <div key={i} style={{ position: 'absolute', left: cx + PLAB[i][0] * s - 50, top: cy + PLAB[i][1] * s - 33, width: 100, height: 66, textAlign: 'center', lineHeight: '66px', fontSize: 58, fontWeight: 900, color: C.ink, background: C.bg, borderRadius: 18, opacity: o, transform: `scale(${0.85 + 0.15 * o})` }}>{t}</div>
        );
      })}
      {center && f >= center[1] && (
        <div style={{ position: 'absolute', left: cx - 70, top: cy - 44 * Math.max(0.8, s), width: 140, textAlign: 'center', fontSize: 80 * Math.max(0.75, s), fontWeight: 900, color: C.ink, transform: `scale(${Math.min(1.15, pop(f, center[1]))})` }}>{center[0]}</div>
      )}
      {reg.map((r, i) => {
        if (f < r.a || f >= (r.e ?? INF)) return null;
        const [dx, dy] = REG[r.k];
        const sz = Math.max(48, (r.sz ?? 66) * Math.max(0.8, s));
        return (
          <div key={i} style={{ position: 'absolute', left: cx + dx * s - 80, top: cy + dy * s - sz * 0.62, width: 160, textAlign: 'center', fontSize: sz, fontWeight: 900, lineHeight: 1.2, color: r.c ?? C.ink, transform: `scale(${Math.min(1.15, pop(f, r.a))})`, opacity: ease(f, r.a, 6) * (1 - ease(f, (r.e ?? INF) - 6, 6)) }}>{r.t}</div>
        );
      })}
      {q && (['n', 't', 'r'] as const).map((k, i) => {
        if (f < q.a || f >= (q.e ?? INF)) return null;
        const [dx, dy] = REG[k];
        const gp = q.glow === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - q.glow) / 50)));
        const sz = 100 * Math.max(0.8, s);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: cx + dx * s - 80 * s, top: cy + dy * s - 80 * s, width: 160 * s, height: 160 * s, borderRadius: '50%', background: ACT[i], opacity: 0.45 * gp }} />
            <div style={{ position: 'absolute', left: cx + dx * s - 50, top: cy + dy * s - sz * 0.62, width: 100, textAlign: 'center', fontSize: sz, fontWeight: 900, color: ACT[i], opacity: ease(f, q.a, 10), transform: `scale(${0.8 + 0.2 * ease(f, q.a, 12) + 0.15 * gp})` }}>?</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- question card and choices ----------
const mk = (f: number, on: number, children: React.ReactNode) => (f < on ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x: number; y: number; w: number; m?: number[] }> = ({ x, y, w, m = [] }) => {
  const f = useCurrentFrame();
  const g = (i: number) => m[i] ?? INF;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.3, ...fadeUp(f, 0, 8) }}>
      In a survey of 100 people, 60 read the news, 50 watch TV, and 40 listen to the radio. 25 read the news and watch TV, 20 read the news and listen to the radio, 15 watch TV and listen to the radio, and 10 do all three. {mk(f, g(0), '(The pair counts include the 10.)')} How many people do {mk(f, g(1), 'exactly one of the three')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 52, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? Math.max(0.9, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '8px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})`, whiteSpace: 'nowrap' }}>
            <span style={{ color: green ? '#fff' : MET, fontSize: size * 0.92, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const Scale: React.FC<{ y: number }> = ({ y }) => <Label x={60} y={y} start={0} size={48} color={MET} center={false}>Circles are not drawn to scale</Label>;
// the question layout shared by question / asked: Venn left, card + choices right
const QX = 920, QY = 120, QW = 960;
const QV = { cx: 470, cy: 400, s: 0.7 };
const QCHOICE_Y = 705;
// everything the question scene has put on the Venn by its end
const qSizes = (a = -100): [string, number][] => [['60', a], ['50', a], ['40', a]];
const qPairs = (a = -100): [string, number][] => [['25', a], ['20', a], ['15', a]];

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <Venn uid="in" cx={960} cy={470} s={1} nameAt={[wf(scene, 0, 'news'), wf(scene, 0, 'tv'), wf(scene, 0, 'radio')]} q={{ a: wf(scene, 0, 'who'), glow: wf(scene, 0, 'just one') }} />
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const m = [wf(scene, 3, 'include the ten'), wf(scene, 3, 'exactly one')];
  const pulses = ['thirty', 'forty', 'fifty', 'sixty', 'ninety'].map((w) => wf(scene, 4, w));
  const tv = wf(scene, 1, 'fifty'), news = wf(scene, 1, 'sixty'), radio = wf(scene, 1, 'forty');
  const p1 = wf(scene, 2, 'twenty five'), p2 = wf(scene, 2, 'twenty do'), p3 = wf(scene, 2, 'fifteen'), ten = wf(scene, 2, 'ten do all three');
  return (
    <>
      <Venn uid="q" {...QV} nameAt={[news, tv, radio]} sizes={[['60', news], ['50', tv], ['40', radio]]}
        pairs={[['25', p1], ['20', p2], ['15', p3]]} center={['10', ten]}
        glow={[{ pair: 0, a: p1 }, { pair: 1, a: p2 }, { pair: 2, a: p3 }, { center: true, a: ten, e: ten + 70 }]} />
      <QCard x={QX} y={QY} w={QW} m={m} />
      <Scale y={720} />
      <ChoiceRow x={QX} y={QCHOICE_Y} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const ten = wf(scene, 1, 'ten listen');
  return (
    <>
      <Venn uid="as" {...QV} nameAt={[-100, -100, -100]} sizes={qSizes()} pairs={qPairs()} center={['10', -100]}
        q={{ a: wf(scene, 0, 'inside just one'), glow: wf(scene, 0, 'inside just one') }}
        glow={[{ pair: 0, a: wf(scene, 1, 'twenty five'), e: ten + 10 }, { center: true, a: ten, e: ten + 70 }]} />
      <QCard x={QX} y={QY} w={QW} m={[]} />
      <Scale y={720} />
      <ChoiceRow x={QX} y={QCHOICE_Y} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={40} y={132} w={1100} />
    <ChoiceRow x={60} y={640} size={50} />
    <Scale y={748} />
    <Venn uid="p1" cx={1520} cy={257} s={0.5} nameAt={[-100, -100, -100]} sizes={qSizes()} q={{ a: -100 }} />
    <div style={{ position: 'absolute', left: 1180, top: 474, width: 700, height: 420, transform: 'scale(0.72)', transformOrigin: '50% 0' }}>
      <Countdown scene={scene} seconds={5} x={350} y={260} tick={TICK} label={<span style={{ fontSize: 68, whiteSpace: 'nowrap', display: 'inline-block', margin: '0 -60px' }}>Pause &amp; try it!</span>} />
    </div>
  </>
);

// ---------- solution 1 ----------
const SV = { cx: 500, cy: 450, s: 0.9 };
const EQX = 940;
const S1X = 1010; // clear of the TV label
const News: SceneComponent = ({ scene }) => {
  const tvAt = wf(scene, 1, 'twenty five'), radAt = wf(scene, 1, 'the twenty', 1);
  const tenAt = wf(scene, 2, 'the ten', 1), twice = wf(scene, 2, 'twice'), back = wf(scene, 3, 'add ten');
  const res = wf(scene, 4, "that's twenty five", 1), only = wf(scene, 0, 'only news');
  return (
    <>
      <Venn uid="s1" {...SV} nameAt={[-100, -100, -100]} sizes={qSizes()} center={['10', tenAt]}
        dim={[[1, wf(scene, 0, 'news circle')], [2, wf(scene, 0, 'news circle')]]}
        hatch={[{ pair: 0, a: tvAt, ang: 45, lift: back }, { pair: 1, a: radAt, ang: -45 }]}
        reg={[{ k: 'n', t: '?', a: only, e: res, c: TEAL }, { k: 'n', t: '25', a: res, c: TEAL }]} />
      <EqSplit x={S1X} y={190} size={72} parts={[[tc(TEAL, 60), wf(scene, 0, 'sixty')], [T`-\,25`, tvAt], [T`-\,20`, radAt], [T`+\,10`, back], [T`=\,25`, res]]} />
      <Chip x={S1X} y={330} start={twice} end={back} color={RED} size={56}>taken away twice!</Chip>
      <Chip x={S1X} y={330} start={back} color={OK} soft size={56}>put back once: +10</Chip>
      <Label x={S1X} y={455} start={wf(scene, 0, 'only news')} end={res} size={56} color={TEAL} center={false}>only news: how many?</Label>
    </>
  );
};

const Rest: SceneComponent = ({ scene }) => {
  const tvStep = wf(scene, 0, 'now tv'), radStep = wf(scene, 1, 'next radio'), sum = at(scene, 2);
  const t1 = wf(scene, 0, 'twenty five'), t2 = wf(scene, 0, 'fifteen'), t3 = wf(scene, 0, 'plus ten');
  const r1 = wf(scene, 1, 'minus twenty', 1), r2 = wf(scene, 1, 'minus fifteen', 1), r3 = wf(scene, 1, 'plus ten');
  const tRes = wf(scene, 0, "that's twenty", 1), rRes = wf(scene, 1, "that's fifteen", 1);
  const done = wf(scene, 4, 'sixty');
  const end = lineEnd(scene, 4);
  return (
    <>
      <Venn uid="s2" {...SV} nameAt={[-100, -100, -100]} sizes={qSizes()} center={['10', -100]}
        dim={[[0, tvStep, sum], [2, tvStep, radStep], [1, radStep, sum]]}
        hatch={[
          { pair: 0, a: t1, e: radStep, ang: 45, lift: t3 }, { pair: 2, a: t2, e: radStep, ang: -45 },
          { pair: 1, a: r1, e: sum, ang: 45, lift: r3 }, { pair: 2, a: r2, e: sum, ang: -45 },
        ]}
        reg={[{ k: 'n', t: '25', a: -100, c: TEAL }, { k: 't', t: '20', a: tRes, c: PUR }, { k: 'r', t: '15', a: rRes, c: AMB }]} />
      <EqSplit x={S1X} y={170} size={64} parts={[[tc(PUR, 50), tvStep + 6], [T`-\,25`, t1], [T`-\,15`, t2], [T`+\,10`, t3], [T`=\,20`, tRes]]} />
      <EqSplit x={S1X} y={270} size={64} parts={[[tc(AMB, 40), radStep + 6], [T`-\,20`, r1], [T`-\,15`, r2], [T`+\,10`, r3], [T`=\,15`, rRes]]} />
      <EqSplit x={S1X} y={420} size={72} parts={[[tc(TEAL, 25), wf(scene, 2, 'twenty five')], [T`+\,${tc(PUR, 20)}`, wf(scene, 2, 'plus twenty', 1)], [T`+\,${tc(AMB, 15)}`, wf(scene, 2, 'plus fifteen', 1)], [T`=`, wf(scene, 3, 'exactly one')]]}
        box={{ at: wf(scene, 3, 'exactly one'), fillAt: done, value: '60' }} />
      <ChoiceRow x={EQX} y={700} start={at(scene, 3)} greenAt={wf(scene, 5, 'choice d', 1)} />
      <Confetti x={1600} y={470} start={end} seed={5} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: count the names ----------
const BARX = 230, BU = 8;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const bars: [string, number, number, string][] = [['news', 60, wf(scene, 1, 'sixty'), TEAL], ['TV', 50, wf(scene, 1, 'fifty'), PUR], ['radio', 40, wf(scene, 1, 'forty'), AMB]];
  const listAt = [wf(scene, 0, 'news'), wf(scene, 0, 'tv'), wf(scene, 0, 'radio')];
  const pairsEnd = wf(scene, 3, 'thirty') - 2;
  const pair = (y: number, a: string, r: string, aAt: number, rAt: number) => (
    <EqSplit x={EQX} y={y} size={64} end={pairsEnd} parts={[[a, aAt], [r, rAt]]} />
  );
  return (
    <>
      {bars.map(([n, v, a, col], i) => {
        const y = 190 + i * 100;
        const g = ease(f, a, 14);
        return (
          <div key={n}>
            <div style={{ position: 'absolute', left: 40, top: y + 6, width: 170, textAlign: 'right', fontSize: 52, fontWeight: 900, color: col, opacity: ease(f, listAt[i], 10) }}>{n}</div>
            <div style={{ position: 'absolute', left: BARX, top: y, width: v * BU, height: 72, boxSizing: 'border-box', borderRadius: 14, border: `5px dashed ${col}`, background: '#fff', opacity: ease(f, wf(scene, 0, 'another', 0, i * 6), 10) }} />
            <div style={{ position: 'absolute', left: BARX, top: y, width: v * BU * g, height: 72, borderRadius: 14, background: col, opacity: g > 0 ? 1 : 0, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 18, boxSizing: 'border-box', overflow: 'hidden', whiteSpace: 'nowrap', fontSize: 52, fontWeight: 900, color: '#fff' }}>{g > 0.85 ? v : ''}</div>
          </div>
        );
      })}
      <EqSplit x={EQX} y={180} size={72} parts={[[tc(TEAL, 60), wf(scene, 1, 'sixty')], [T`+\,${tc(PUR, 50)}`, wf(scene, 1, 'fifty')], [T`+\,${tc(AMB, 40)}`, wf(scene, 1, 'forty')], [T`=\,150`, wf(scene, 1, 'one hundred fifty')]]} />
      {pair(290, T`25-10`, T`=\,15`, wf(scene, 2, 'take the ten'), wf(scene, 2, 'fifteen'))}
      {pair(390, T`20-10`, T`=\,10`, wf(scene, 2, 'take the ten', 0, 14), wf(scene, 2, 'ten and five'))}
      {pair(490, T`15-10`, T`=\,5`, wf(scene, 2, 'take the ten', 0, 28), wf(scene, 2, 'five'))}
      <EqSplit x={60} y={590} size={72} parts={[[T`15+10+5`, wf(scene, 2, 'five')], [T`=\,30`, wf(scene, 2, 'thirty')]]} lastColor={PUR} />
      <Label x={60} y={510} start={wf(scene, 2, 'exactly two')} size={56} color={PUR} center={false}>exactly two</Label>
      <EqSplit x={EQX} y={290} size={72} parts={[[T`30\times 2`, wf(scene, 3, 'thirty')], [T`=\,60`, wf(scene, 3, 'sixty')]]} />
      <Label x={1440} y={302} start={wf(scene, 3, 'names')} size={52} color={MET} center={false}>names used</Label>
      <EqSplit x={EQX} y={395} size={72} parts={[[T`10\times 3`, wf(scene, 4, 'ten')], [T`=\,30`, wf(scene, 4, "that's thirty", 1)]]} />
      <Label x={1440} y={407} start={wf(scene, 4, 'more names')} size={52} color={MET} center={false}>names used</Label>
      <EqSplit x={EQX} y={515} size={72} lastColor={OK} parts={[[T`150`, wf(scene, 5, 'one hundred fifty')], [T`-\,60`, wf(scene, 5, 'minus sixty', 1)], [T`-\,30`, wf(scene, 5, 'minus thirty', 1)], [T`=\,60`, wf(scene, 5, 'leaves sixty', 1)]]} />
      <Chip x={EQX} y={630} start={wf(scene, 6, 'sixty')} color={OK} size={56}>✓ same answer: 60</Chip>
      <Label x={EQX} y={740} start={wf(scene, 6, 'pick this way')} size={52} color={PUR} center={false}>Exactly two easy to find? Use this.</Label>
    </>
  );
};

// ---------- traps ----------
const CX = [40, 454, 828];
const CW = [396, 356, 356];
const EX0 = 1202, EXW = 678, CH = 560;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L5 = at(scene, 4);
  const slide = ease(f, L5, 22);
  const abc = 1 - ease(f, L5, 14);
  const ex = EX0 - (EX0 - 40) * slide;
  const hdr = (x: number, y: number, t: string, a: number, strikeAt: number) => (
    <>
      <Label x={x + 26} y={y + 20} start={a} size={60} weight={900} color={RED} center={false}>{t}</Label>
      <Strike x={x + 22} y={y + 52} w={170} start={strikeAt} />
    </>
  );
  const tx = (i: number) => CX[i] + 28;
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, opacity: abc }}>
        {CX.map((x, i) => <Card key={i} x={x} y={150} w={CW[i]} h={CH} start={at(scene, i)} color={RED} />)}
        {/* A: exactly two */}
        {hdr(CX[0], 150, 'A · 30', wf(scene, 0, 'thirty'), lineEnd(scene, 0))}
        <Label x={tx(0)} y={270} w={304} start={wf(scene, 0, 'exactly two')} size={52} color={RED} center={false}>exactly two</Label>
        <EqSplit x={tx(0)} y={360} size={56} parts={[[T`15+10+5`, wf(scene, 0, 'exactly two')]]} />
        <EqSplit x={tx(0)} y={450} size={56} parts={[[T`=\,30`, wf(scene, 0, 'exactly two', 0, 10)]]} />
        {/* B: everyone on the radio */}
        {hdr(CX[1], 150, 'B · 40', wf(scene, 1, 'forty'), lineEnd(scene, 1))}
        <Label x={tx(1)} y={270} w={304} start={wf(scene, 1, 'everyone')} size={52} color={AMB} center={false}>everyone on the radio</Label>
        <Label x={tx(1)} y={440} w={304} start={wf(scene, 1, 'twenty five')} size={52} color={RED} center={false}>25 do others too</Label>
        {/* C: everyone on TV */}
        {hdr(CX[2], 150, 'C · 50', wf(scene, 2, 'fifty'), lineEnd(scene, 2))}
        <Label x={tx(2)} y={270} w={304} start={wf(scene, 2, 'everyone')} size={52} color={PUR} center={false}>everyone on TV</Label>
        <Label x={tx(2)} y={440} w={304} start={wf(scene, 2, 'thirty')} size={52} color={RED} center={false}>30 do others too</Label>
      </div>
      {/* E */}
      <div style={{ position: 'absolute', left: ex - EX0, top: 0, width: 1920, height: 1080 }}>
        <Card x={EX0} y={150} w={EXW} h={CH} start={at(scene, 3)} color={RED} />
        {hdr(EX0, 150, 'E · 90', wf(scene, 3, 'ninety'), wf(scene, 4, 'is sixty'))}
        <EqSplit x={EX0 + 28} y={250} size={60} parts={[[T`150`, wf(scene, 3, 'one hundred fifty')], [T`-\,25`, wf(scene, 3, 'twenty five')], [T`-\,20`, wf(scene, 3, 'twenty and')], [T`-\,15`, wf(scene, 3, 'and fifteen', 1)]]} />
        <EqSplit x={EX0 + 28} y={340} size={60} parts={[[T`=\,90`, wf(scene, 3, 'and fifteen', 1, 14)]]} />
        <Label x={EX0 + 28} y={440} w={620} start={wf(scene, 4, 'the thirty')} size={52} color={RED} center={false}>the 30 who do exactly two are still in the 90</Label>
        <EqSplit x={EX0 + 28} y={590} size={64} lastColor={OK} parts={[[T`90-30`, wf(scene, 4, 'ninety minus')], [T`=\,60`, wf(scene, 4, 'is sixty', 1)]]} />
      </div>
      <Win from={L5} to={INF}>
        <Venn uid="tr" cx={1350} cy={450} s={0.85} nameAt={[L5, L5, L5]} lead={false}
          reg={[{ k: 'nt', t: '15', a: wf(scene, 4, 'exactly two'), c: PUR }, { k: 'nr', t: '10', a: wf(scene, 4, 'exactly two', 0, 8), c: PUR }, { k: 'tr', t: '5', a: wf(scene, 4, 'exactly two', 0, 16), c: PUR }]} />
      </Win>
    </>
  );
};

// ---------- variant: kids at the park ----------
const VN = ['bikes', 'skating', 'climbing'];
const VV = { cx: 480, cy: 440, s: 0.8 };
const Variant: SceneComponent = ({ scene }) => {
  const sz = [wf(scene, 0, 'forty'), wf(scene, 0, 'thirty five'), wf(scene, 0, 'and thirty', 1)];
  // whisper misplaces this line's words: use its speech segments instead (fifteen | bike and skate | twelve… | ten… | and five…)
  const segs = (WORDS as unknown as Record<string, [number, number][]>)[`${scene.id}:1:segs`];
  if (segs.length !== 5) throw new Error(`variant line 1: ${segs.length} speech segments, expected 5`);
  const [p0, , p1, p2, c] = segs.map(([a]) => scene.lines[1].from + a);
  const p = [p0, p1, p2];
  return (
    <>
      <Venn uid="v" {...VV} names={VN} nameAt={sz} sizes={[['40', sz[0]], ['35', sz[1]], ['30', sz[2]]]}
        pairs={[['15', p[0]], ['12', p[1]], ['10', p[2]]]} center={['5', c]}
        glow={[{ pair: 0, a: p[0] }, { pair: 1, a: p[1] }, { pair: 2, a: p[2] }, { center: true, a: c, e: c + 60 }]} />
      <Scale y={750} />
      <Chip x={1000} y={150} start={wf(scene, 0, 'eighty')} color={C.primary} size={64}>80 kids</Chip>
      <Chip x={1310} y={150} start={wf(scene, 2, 'exactly one')} color={PUR} size={64}>exactly one?</Chip>
      <Label x={1000} y={270} start={wf(scene, 2, 'pair counts')} size={52} center={false}>Pair counts include the 5</Label>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Venn uid="v2" {...VV} names={VN} nameAt={[-100, -100, -100]} sizes={[['40', -100], ['35', -100], ['30', -100]]} pairs={[['15', -100], ['12', -100], ['10', -100]]} center={['5', -100]} />
    <Scale y={750} />
    <Chip x={1000} y={150} start={0} color={C.primary} size={64}>80 kids</Chip>
    <Chip x={1310} y={150} start={0} color={PUR} size={64}>exactly one?</Chip>
    <Label x={1000} y={270} start={0} size={52} center={false}>Pair counts include the 5</Label>
    <Countdown scene={scene} seconds={5} x={1560} y={620} tick={TICK} />
  </>
);

const VEQ = 1010;
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  return (
    <>
      <Venn uid="va" {...VV} names={VN} nameAt={[-100, -100, -100]} sizes={[['40', -100], ['35', -100], ['30', -100]]} pairs={[['15', -100], ['12', -100], ['10', -100]]} center={['5', -100]}
        dim={[[1, w(0, 'only bikes'), at(scene, 1)], [2, w(0, 'only bikes'), at(scene, 1)], [0, at(scene, 1), at(scene, 2)], [2, at(scene, 1), at(scene, 2)], [0, at(scene, 2), at(scene, 3)], [1, at(scene, 2), at(scene, 3)]]}
        reg={[{ k: 'n', t: '18', a: w(0, 'eighteen'), c: TEAL }, { k: 't', t: '15', a: w(1, 'fifteen', 0, 0, 1), c: PUR }, { k: 'r', t: '13', a: w(2, 'thirteen'), c: AMB }]} />
      <EqSplit x={VEQ} y={170} size={64} parts={[[tc(TEAL, 40), w(0, 'forty')], [T`-\,15`, w(0, 'minus fifteen', 1)], [T`-\,12`, w(0, 'minus twelve', 1)], [T`+\,5`, w(0, 'plus five', 1)], [T`=\,18`, w(0, 'eighteen')]]} />
      <EqSplit x={VEQ} y={270} size={64} parts={[[tc(PUR, 35), w(1, 'thirty five')], [T`-\,15`, w(1, 'minus fifteen', 1)], [T`-\,10`, w(1, 'minus ten', 1)], [T`+\,5`, w(1, 'plus five', 1)], [T`=\,15`, w(1, 'fifteen', 0, 0, 1)]]} />
      <EqSplit x={VEQ} y={370} size={64} parts={[[tc(AMB, 30), w(2, 'thirty')], [T`-\,12`, w(2, 'minus twelve', 1)], [T`-\,10`, w(2, 'minus ten', 1)], [T`+\,5`, w(2, 'plus five', 1)], [T`=\,13`, w(2, 'thirteen')]]} />
      <EqSplit x={VEQ} y={520} size={72} parts={[[T`18+15+13`, w(3, 'eighteen')], [T`=`, w(3, 'exactly one')]]} box={{ at: w(3, 'exactly one'), fillAt: w(4, 'forty six'), value: '46' }} />
      <Label x={VEQ} y={690} center={false} start={w(4, 'kids')} size={56} color={OK}>kids do exactly one</Label>
      <Confetti x={1600} y={560} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const a = wf(scene, 0, 'take out'), b = wf(scene, 0, 'overlaps'), c = wf(scene, 0, 'add back');
  return (
    <>
      <Venn uid="rc" {...SV} nameAt={[-100, -100, -100]} sizes={qSizes()} center={['10', -100]}
        dim={[[1, 0], [2, 0]]}
        hatch={[{ pair: 0, a, ang: 45, lift: c }, { pair: 1, a: b, ang: -45 }]} />
      <Label x={S1X} y={200} start={wf(scene, 0, 'for just one circle')} size={64} weight={900} color={TEAL} center={false}>Just one circle</Label>
      <Label x={S1X} y={320} start={a} size={60} color={RED} center={false}>take out both overlaps</Label>
      <Label x={S1X} y={430} start={c} size={60} color={OK} center={false}>add back the middle</Label>
      <Label x={S1X} y={560} start={wf(scene, 1, 'taken out twice')} size={56} color={C.ink} center={false} w={870}>The middle was taken out twice, so it goes back once.</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Stay curious!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-news': News,
  'sol1-rest': Rest,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the equal-circle Venn with a newspaper, a TV and a radio, "?" in each outer-only region, no numbers.
const Icon: React.FC<{ kind: 0 | 1 | 2; x: number; y: number }> = ({ kind, x, y }) => {
  const c = ACT[kind];
  return (
    <svg width={120} height={120} viewBox="0 0 100 100" style={{ position: 'absolute', left: x - 60, top: y - 60 }}>
      {kind === 0 && (
        <>
          <rect x={10} y={16} width={80} height={68} rx={9} fill="#fff" stroke={c} strokeWidth={7} />
          <rect x={20} y={27} width={26} height={20} fill={c} />
          <path d="M54 30H80M54 42H80M20 58H80M20 70H80" stroke={c} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
      {kind === 1 && (
        <>
          <path d="M34 20L50 34L66 20" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
          <rect x={8} y={32} width={84} height={56} rx={11} fill="#fff" stroke={c} strokeWidth={7} />
          <rect x={18} y={42} width={50} height={36} rx={6} fill={c} fillOpacity={0.3} />
          <circle cx={79} cy={52} r={5} fill={c} /><circle cx={79} cy={68} r={5} fill={c} />
        </>
      )}
      {kind === 2 && (
        <>
          <path d="M24 34L70 10" stroke={c} strokeWidth={6} strokeLinecap="round" />
          <rect x={8} y={32} width={84} height={56} rx={11} fill="#fff" stroke={c} strokeWidth={7} />
          <circle cx={34} cy={60} r={17} fill={c} fillOpacity={0.3} stroke={c} strokeWidth={5} />
          <path d="M62 50H80M62 62H80M62 74H80" stroke={c} strokeWidth={6} strokeLinecap="round" />
        </>
      )}
    </svg>
  );
};
export const Thumb: React.FC = () => {
  const s = 0.68, cx = 330, cy = 290;
  const R = R0 * s;
  const pos = OFF.map(([dx, dy]) => [cx + dx * s, cy + dy * s]);
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['News,', 'TV,', <span key="u" style={{ color: RED }}>Radio?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 600 }}>
        <svg width={660} height={600} style={{ position: 'absolute', left: 0, top: 0 }}>
          {pos.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={R} fill={ACT[i]} fillOpacity={0.22} stroke={ACT[i]} strokeWidth={8} />)}
        </svg>
        {(['n', 't', 'r'] as const).map((k, i) => (
          <div key={k} style={{ position: 'absolute', left: cx + REG[k][0] * s - 45, top: cy + REG[k][1] * s - 62, width: 90, textAlign: 'center', fontSize: 100, fontWeight: 900, color: ACT[i] }}>?</div>
        ))}
        <Icon kind={0} x={70} y={60} />
        <Icon kind={1} x={590} y={60} />
        <Icon kind={2} x={560} y={540} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
