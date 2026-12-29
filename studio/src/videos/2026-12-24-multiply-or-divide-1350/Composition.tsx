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

export const SLUG = '2026-12-24-multiply-or-divide-1350';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const BLU = C.blue;
const RED = C.red;
const MET = '#8d9ab3';
const P: Record<number, string> = { 2: BLU, 3: AMB, 5: VIO };
const pc = (p: number) => T`\textcolor{${P[p]}}{${p}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json); throws if it isn't there. */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const toks = phrase.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
  let seen = 0;
  for (let k = 0; k + toks.length <= ws.length; k++) {
    if (toks.every((t, j) => ws[k + j][0] === t)) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k + skip][1] + off;
    }
  }
  throw new Error(`phrase "${phrase}" not in line ${i} of ${s.id}`);
};
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    let ok = false;
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; ok = true; break; }
    }
    if (!ok) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Line start + fraction t of the line (scene-relative frame). */
const L = (s: Scene, i: number, t = 0) => at(s, i, t);
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 60, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={Math.max(56, size)} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={Math.max(56, size)} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 50, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(${center ? '-50%' : '0'}, ${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: '50% 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 50, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; start: number }> = ({ x, y, value, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 120, top: y - 120, width: 240, height: 240, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: value.length > 2 ? 100 : 120, fontWeight: 900, transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      {value}
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- pieces ----------
/** A plain block cube (three faces, no grid lines). */
const PlainCube: React.FC<{ x: number; y: number; s: number; start?: number; label?: string }> = ({ x, y, s, start = 0, label }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, transform: `scale(${p})`, opacity: ease(f, start, 8) }}>
      <svg width={s} height={s} viewBox="0 0 100 100">
        <polygon points="0,30 70,30 70,100 0,100" fill={GRN} />
        <polygon points="0,30 30,0 100,0 70,30" fill="#7ee8c0" />
        <polygon points="70,30 100,0 100,70 70,100" fill="#08986a" />
      </svg>
      {label && <div style={{ position: 'absolute', left: 0, top: s * 0.3, width: s * 0.7, height: s * 0.7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: '#fff' }}>{label}</div>}
    </div>
  );
};

/** k×k×k isometric block of cubes: a picture of a perfect cube. (x, y) = top corner of the top face. */
const CubePic: React.FC<{ x: number; y: number; k: number; e: number; start: number }> = ({ x, y, k, e, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 16);
  if (p <= 0) return null;
  const ux = e * 0.866;
  const uy = e * 0.5;
  const Pt = (i: number, j: number, h: number) => `${x + (i - j) * ux},${y + (i + j) * uy + h * e}`;
  const face = (pts: string[], fill: string) => <polygon points={pts.join(' ')} fill={fill} stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
  const cells: React.ReactNode[] = [];
  for (let a = 0; a < k; a++)
    for (let b = 0; b < k; b++) {
      cells.push(<g key={`t${a}${b}`}>{face([Pt(a, b, 0), Pt(a + 1, b, 0), Pt(a + 1, b + 1, 0), Pt(a, b + 1, 0)], '#b9acff')}</g>);
      cells.push(<g key={`r${a}${b}`}>{face([Pt(k, a, b), Pt(k, a + 1, b), Pt(k, a + 1, b + 1), Pt(k, a, b + 1)], '#7b61ff')}</g>);
      cells.push(<g key={`l${a}${b}`}>{face([Pt(a, k, b), Pt(a + 1, k, b), Pt(a + 1, k, b + 1), Pt(a, k, b + 1)], '#9a86ff')}</g>);
    }
  return <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}><g opacity={p} transform={`translate(0 ${(1 - p) * 20})`}>{cells}</g></svg>;
};

/** The 1350 sign at a fork: road "×" up to a big cube, road "÷" down to a small one. Everything is positioned in a 820×360 box scaled by k. */
const Fork: React.FC<{ x: number; y: number; k: number; kx?: number; roadsAt: number; upAt: number; downAt: number; cubesAt: number; q?: boolean }> = ({ x, y, k, kx = k, roadsAt, upAt, downAt, cubesAt, q = false }) => {
  const f = useCurrentFrame();
  const r = ease(f, roadsAt, 20);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 820 * kx, height: 400 * k }}>
      <svg width={820 * kx} height={400 * k} style={{ position: 'absolute', left: 0, top: 0 }}>
        <path d={`M ${260 * kx} ${230 * k} L ${590 * kx} ${110 * k}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r} stroke={MET} strokeWidth={16 * k} strokeLinecap="round" fill="none" />
        <path d={`M ${260 * kx} ${230 * k} L ${620 * kx} ${350 * k}`} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - r} stroke={MET} strokeWidth={16 * k} strokeLinecap="round" fill="none" />
      </svg>
      <div style={{ position: 'absolute', left: 0, top: 230 * k - Math.max(60 * k, 40), width: Math.max(260 * kx, 150), height: Math.max(120 * k, 80), boxSizing: 'border-box', background: '#fff', border: `6px solid ${C.ink}`, borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: Math.max(56, 76 * k), fontWeight: 900, boxShadow: '0 6px 20px rgba(30,40,80,0.10)' }}>1350</div>
      <Chip x={520 * kx} y={135 * k} center start={upAt} color={GRN} size={48}>×</Chip>
      <Chip x={450 * kx} y={293 * k} center start={downAt} color={AMB} size={48}>÷</Chip>
      <PlainCube x={600 * kx} y={10 * k} s={170 * k} start={cubesAt} label={q ? '?' : undefined} />
      <PlainCube x={640 * kx} y={290 * k} s={110 * k} start={cubesAt + 4} label={q ? '?' : undefined} />
    </div>
  );
};

type Tile = { at: number; add?: boolean; out?: number };
/** A prime's trays (three slots each, more tiles open another tray). Added tiles are dashed, removed ones drop out below. */
const Tray: React.FC<{ x: number; y: number; start: number; end?: number; p: number; glyph?: string; tiles: Tile[]; full?: number; full2?: number; label?: string; labelAt?: number; warn?: string; warnAt?: number }> = ({
  x, y, start, end = INF, p, glyph, tiles, full = INF, full2 = INF, label, labelAt = INF, warn, warnAt = INF,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const color = P[p];
  const nChunks = Math.max(1, Math.ceil(tiles.length / 3));
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 20, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {Array.from({ length: nChunks }, (_, c) => {
        const rim = f >= (c === 0 ? full : full2);
        return (
          <div key={c} style={{ display: 'flex', gap: 14, padding: 14, borderRadius: 28, background: '#fff', border: `5px solid ${rim ? OK : C.line}`, boxShadow: rim ? '0 0 0 4px rgba(33,196,93,0.25)' : '0 4px 14px rgba(30,40,80,0.08)' }}>
            {[0, 1, 2].map((j) => {
              const t = tiles[c * 3 + j];
              const on = !!t && f >= t.at;
              const outP = t && t.out !== undefined ? ease(f, t.out, 14) : 0;
              const shown = on && outP < 1;
              const dropIn = t && t.add ? (1 - ease(f, t.at, 14)) * -60 : 0;
              return (
                <div key={j} style={{ width: 104, height: 104, boxSizing: 'border-box', borderRadius: 22, border: shown ? (t.add ? `5px dashed ${color}` : 'none') : `4px dashed ${C.line}`, background: shown ? (t.add ? `${color}26` : color) : 'transparent', color: t && t.add ? color : '#fff', fontSize: 64, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  opacity: shown ? ease(f, t.at, 6) * (1 - outP) : 1, transform: shown ? `translateY(${dropIn + outP * 90}px) scale(${Math.min(1.1, pop(f, t.at))})` : 'none' }}>
                  {shown ? (glyph ?? p) : ''}
                </div>
              );
            })}
          </div>
        );
      })}
      {label && f >= labelAt && <div style={{ fontSize: 52, fontWeight: 900, color, opacity: ease(f, labelAt, 8), whiteSpace: 'nowrap' }}>{label}</div>}
      {warn && f >= warnAt && <div style={{ fontSize: 48, fontWeight: 900, color: RED, opacity: ease(f, warnAt, 8), whiteSpace: 'nowrap' }}>{warn}</div>}
    </div>
  );
};

const CH = ['30', '52', '70', '80', '100'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? Math.max(1, pop(f, greenAt)) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO, marginRight: 14 }}>{'ABCDE'[i]}</span>{c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; start?: number; m1?: number; m2?: number }> = ({ x = 60, y = 150, w, sz, start = 0, m1 = INF, m2 = INF }) => {
  const f = useCurrentFrame();
  const mk = (on: number, c: React.ReactNode) => (on >= INF ? <span>{c}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{c}</span></Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '10px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.2, ...fadeUp(f, start, 8) }}>
      Let <V>n</V> be the smallest positive integer such that {mk(m1, <><Tex tex="1350n" size={Math.max(56, sz + 6)} /> is a perfect cube</>)}, and let <V>m</V> be the smallest positive integer such that {mk(m2, <><Tex tex={T`\dfrac{1350}{m}`} size={Math.max(56, sz + 6)} /> is a perfect cube</>)}. <span style={{ whiteSpace: 'nowrap' }}>What is <Tex tex="n + m" size={Math.max(56, sz + 6)} />?</span>
    </div>
  );
};

// ---------- scenes ----------
const Intro: SceneComponent = ({ scene }) => (
  <Fork x={250} y={190} k={1.5} roadsAt={wf(scene, 0, 'two roads')} upAt={wf(scene, 0, 'multiply')} downAt={wf(scene, 0, 'divide')} cubesAt={wf(scene, 0, 'perfect cube')} />
);

const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 4, 'thirty'), wf(scene, 4, 'fifty two'), wf(scene, 4, 'seventy'), wf(scene, 4, 'eighty'), wf(scene, 4, 'one hundred')];
  return (
    <>
      <QCard x={60} y={135} w={1800} sz={52} start={4} m1={wf(scene, 2, 'times')} m2={wf(scene, 3, 'divided')} />
      <Eq x={100} y={495} start={wf(scene, 2, 'times n')} tex={T`1350 \times ${vc('n')} = \text{cube}`} size={64} />
      <Eq x={1000} y={495} start={wf(scene, 3, 'divided by')} tex={T`1350 \div ${vc('m')} = \text{cube}`} size={64} />
      <Eq x={960} y={590} center start={wf(scene, 4, 'plus')} tex={T`${vc('n')} + ${vc('m')} = \,?`} size={68} />
      <ChoiceRow x={300} y={705} size={52} start={36} pulses={pulses} />
    </>
  );
};

const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={135} start={-20} />
    <ChoiceRow x={60} y={485} size={48} start={-20} />
    <CubePic x={250} y={590} k={4} e={30} start={wf(scene, 0, 'perfect cube')} />
    <EqSplit x={520} y={620} end={L(scene, 1, 0)} parts={[[T`64 =`, wf(scene, 0, 'sixty four')], [T`4 \times 4 \times 4`, wf(scene, 0, 'four times four')]]} size={64} />
    <Chip x={520} y={610} start={wf(scene, 1, 'multiply up')} color={GRN} size={52}>Job 1: multiply up</Chip>
    <Chip x={1100} y={610} start={wf(scene, 1, 'divide down')} color={AMB} size={52}>Job 2: divide down</Chip>
    <Chip x={520} y={725} start={wf(scene, 1, 'add')} color={VIO} soft size={52}>add the two answers</Chip>
  </>
);

const Pause: React.FC<{ scene: Scene; n: 1 | 2 }> = ({ scene, n }) => (
  <>
    {n === 1 ? (
      <>
        <QCard w={1340} sz={48} y={132} start={-20} />
        <ChoiceRow x={60} y={530} size={48} start={-20} />
        <Fork x={60} y={634} k={0.45} kx={0.95} roadsAt={-20} upAt={-20} downAt={-20} cubesAt={-20} />
      </>
    ) : (
      <>
        <Label x={60} y={170} start={-20} color={VIO} weight={900} size={56}>Your turn!</Label>
        <Eq x={60} y={270} start={-20} tex={T`48 \times ${vc('n')} = \text{cube}`} size={68} />
        <Eq x={60} y={400} start={-20} tex={T`48 \div ${vc('m')} = \text{cube}`} size={68} />
        <Eq x={60} y={530} start={-20} tex={T`${vc('n')} + ${vc('m')} = \,?`} size={68} />
        <Label x={60} y={680} start={-20}><V>n</V>, <V>m</V>: smallest positive integers</Label>
      </>
    )}
    <Countdown scene={scene} seconds={5} x={1650} y={n === 1 ? 590 : 480} tick={TICK} />
  </>
);
const Pause1: SceneComponent = ({ scene }) => <Pause scene={scene} n={1} />;
const Pause2: SceneComponent = ({ scene }) => <Pause scene={scene} n={2} />;

const TX = 1000; // x of the trays on the solution scenes
const TY = [200, 350, 500];

const SolPrimes: SceneComponent = ({ scene }) => {
  const [t2] = sq(scene, 2, 'two', 'one');
  const [a3, c3] = sq(scene, 2, 'three threes');
  const [a5, b5] = sq(scene, 2, 'two fives', 'and');
  const [x1, x2, x3] = sq(scene, 1, 'two five five');
  const [y1, y2, y3] = sq(scene, 1, 'three threes multiplied');
  const tx = (t: string) => <Tex tex={t} size={60} />;
  return (
    <>
      <EqSplit x={100} y={180} parts={[[T`1350 =`, wf(scene, 0, 'one thousand')], [T`27`, wf(scene, 0, 'twenty seven')], [T`\times`, wf(scene, 0, 'times')], [T`50`, wf(scene, 0, 'fifty', 0, 0, 1)]]} />
      <EqSplit x={100} y={290} parts={[[T`27 =`, wf(scene, 1, 'twenty seven')], [tx(pc(3)), y1], [tx(T`\times\;${pc(3)}`), y2], [tx(T`\times\;${pc(3)}`), y3]]} />
      <EqSplit x={100} y={400} parts={[[T`50 =`, wf(scene, 1, 'fifty')], [tx(pc(2)), x1], [tx(T`\times\;${pc(5)}`), x2], [tx(T`\times\;${pc(5)}`), x3]]} />
      <Tray x={TX} y={TY[0]} start={L(scene, 2, 0)} p={2} tiles={[{ at: t2 }]} label="2s" labelAt={t2 + 6} />
      <Tray x={TX} y={TY[1]} start={L(scene, 2, 0)} p={3} tiles={[{ at: a3 }, { at: Math.round((a3 + c3) / 2) }, { at: c3 }]} label="3s" labelAt={c3 + 6} />
      <Tray x={TX} y={TY[2]} start={L(scene, 2, 0)} p={5} tiles={[{ at: a5 }, { at: b5 }]} label="5s" labelAt={b5 + 6} />
      <Eq x={100} y={540} start={wf(scene, 3, 'same number')} tex={T`${vc('a')} \times ${vc('a')} \times ${vc('a')}`} size={64} />
      <Chip x={100} y={660} start={wf(scene, 3, 'groups of three')} color={VIO} soft size={56}>groups of 3</Chip>
    </>
  );
};

const SolMultiply: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const [m1, m2] = sq(scene, 1, 'more twos');
  const [f5] = sq(scene, 1, 'five', 'one more');
  return (
    <>
      <Chip x={100} y={190} end={e2} start={wf(scene, 0, 'multiply')} color={GRN} size={56}>Job 1: multiply</Chip>
      <Chip x={100} y={310} end={e2} start={wf(scene, 0, 'put primes in')} color={GRN} soft size={52}>only put primes in</Chip>
      <Label x={100} y={430} end={e2} start={wf(scene, 0, 'every group')} size={52}>every group must be full</Label>
      <Tray x={TX} y={TY[0]} start={-20} p={2} tiles={[{ at: -20 }, { at: m1, add: true }, { at: m2, add: true }]} full={m2 + 8} label="2s" labelAt={-20} />
      <Tray x={TX} y={TY[1]} start={-20} p={3} tiles={[{ at: -20 }, { at: -20 }, { at: -20 }]} full={wf(scene, 1, 'full')} label="3s" labelAt={-20} />
      <Tray x={TX} y={TY[2]} start={-20} p={5} tiles={[{ at: -20 }, { at: -20 }, { at: f5, add: true }]} full={f5 + 8} label="5s" labelAt={-20} />
      <EqSplit x={100} y={190} parts={[[T`2`, wf(scene, 2, 'two')], [T`\times\;2`, wf(scene, 2, 'two', 0, 0, 1)], [T`\times\;5`, wf(scene, 2, 'five')], [T`= 20`, wf(scene, 2, 'twenty')]]} />
      <EqSplit x={100} y={310} lastColor={OK} parts={[[T`${vc('n')} =`, wf(scene, 2, 'n is')], [T`20`, wf(scene, 2, 'twenty', 0, 0, 1)]]} size={68} />
      <EqSplit x={100} y={440} parts={[[T`1350`, wf(scene, 3, 'one thousand')], [T`\times`, wf(scene, 3, 'times')], [T`20`, wf(scene, 3, 'twenty')], [T`= 27{,}000`, wf(scene, 3, 'twenty seven')]]} />
      <Eq x={100} y={560} start={wf(scene, 3, 'thirty')} tex={T`= 30^3`} color={OK} />
    </>
  );
};

const SolDivide: SceneComponent = ({ scene }) => {
  const e2 = L(scene, 2, 0);
  const [g1, g2, g3] = [wf(scene, 1, 'so'), wf(scene, 1, 'they'), wf(scene, 1, 'all')];
  const end4 = lineEnd(scene, 4);
  return (
    <>
      <Chip x={100} y={190} end={e2} start={wf(scene, 0, 'divide')} color={AMB} size={56}>Job 2: divide</Chip>
      <Chip x={100} y={310} end={e2} start={wf(scene, 0, 'take primes out')} color={AMB} soft size={52}>only take primes out</Chip>
      <Tray x={TX} y={TY[0]} start={-20} p={2} tiles={[{ at: -20, out: g1 }]} label="2s" labelAt={-20} />
      <Tray x={TX} y={TY[1]} start={-20} p={3} tiles={[{ at: -20 }, { at: -20 }, { at: -20 }]} full={wf(scene, 1, 'stay')} label="3s" labelAt={-20} />
      <Tray x={TX} y={TY[2]} start={-20} p={5} tiles={[{ at: -20, out: g2 }, { at: -20, out: g3 }]} label="5s" labelAt={-20} />
      <EqSplit x={100} y={190} parts={[[T`2`, wf(scene, 2, 'two')], [T`\times\;5`, wf(scene, 2, 'five')], [T`\times\;5`, wf(scene, 2, 'five', 0, 0, 1)], [T`= 50`, wf(scene, 2, 'fifty')]]} />
      <EqSplit x={100} y={300} lastColor={OK} parts={[[T`${vc('m')} =`, wf(scene, 2, 'm is')], [T`50`, wf(scene, 2, 'fifty', 0, 0, 1)]]} size={68} />
      <EqSplit x={100} y={410} parts={[[T`\text{left:}\ 27 =`, wf(scene, 2, 'twenty seven')], [T`3^3`, wf(scene, 2, 'three cubed')]]} />
      <EqSplit x={100} y={560} parts={[[T`20 + {}\!`, wf(scene, 3, 'twenty')], [T`50`, wf(scene, 3, 'fifty')], [T`= \,?`, wf(scene, 3, 'is')]]} size={68} />
      <ChoiceRow x={100} y={700} size={48} start={wf(scene, 4, 'seventy')} greenAt={wf(scene, 4, 'choice c', 1)} />
      <Confetti x={1650} y={720} start={end4} seed={5} />
      <Badge x={1650} y={720} value="70" start={wf(scene, 4, 'seventy')} />
      <Chime start={end4} />
    </>
  );
};

const CELL = 142;
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const e2 = wf(scene, 2, 'thirty');
  const e3 = wf(scene, 3, 'divide');
  const know = wf(scene, 6, 'know your cubes');
  const [d2, d3, d5] = sq(scene, 0, 'two three five', 'divided by');
  const u = wf(scene, 1, 'divides', 0, 0, 1);
  const cross = Array.from({ length: 8 }, (_, k) => wf(scene, 4, 'test') + k * 15);
  const ok3 = wf(scene, 5, 'three cubed');
  const done = cross.filter((c) => f >= c).length;
  const cx = (idx: number) => 100 + idx * CELL;
  const ladder = [12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1];
  const ladderAt = (idx: number) => (idx === 0 ? wf(scene, 4, 'twelve cubed') : wf(scene, 4, 'eleven cubed') + (idx - 1) * 7);
  return (
    <>
      <Win to={e2}>
        <Eq x={100} y={190} start={wf(scene, 0, 'one thousand')} tex={T`1350 \times ${vc('n')}`} size={64} />
        <Label x={100} y={320} start={wf(scene, 0, 'divided by')} size={52}>can be divided by</Label>
        <Chip x={640} y={316} start={d2} color={P[2]} size={56}>2</Chip>
        <Chip x={755} y={316} start={d3} color={P[3]} size={56}>3</Chip>
        <Chip x={870} y={316} start={d5} color={P[5]} size={56}>5</Chip>
        <Eq x={1050} y={190} start={wf(scene, 1, 'cube')} tex={T`(\;?\;)^3`} size={68} color={VIO} />
        <Label x={1050} y={300} start={u} size={50}>divides the ? too</Label>
        <Chip x={1050} y={390} start={u} color={P[2]} size={56}>2</Chip>
        <Chip x={1165} y={390} start={u + 8} color={P[3]} size={56}>3</Chip>
        <Chip x={1280} y={390} start={u + 16} color={P[5]} size={56}>5</Chip>
        <EqSplit x={1050} y={500} lastColor={OK} parts={[[T`2 \times 3 \times 5 =`, wf(scene, 1, 'so that number')], [T`30`, wf(scene, 1, 'thirty')]]} />
      </Win>
      <EqSplit x={100} y={190} end={e3} parts={[[T`30^3 =`, wf(scene, 2, 'thirty cubed')], [T`27{,}000`, wf(scene, 2, 'twenty seven')]]} />
      <Eq x={100} y={310} end={e3} start={wf(scene, 2, 'twenty times')} tex={T`= 1350 \times 20`} />
      <EqSplit x={100} y={430} end={e3} lastColor={OK} parts={[[T`${vc('n')} =`, wf(scene, 2, 'n is')], [T`20`, wf(scene, 2, 'twenty', 0, 0, 2)]]} size={68} />
      <Win from={L(scene, 3, 0)}>
        <Eq x={100} y={190} start={e3} tex={T`1350 \div ${vc('m')} = \text{cube}`} />
        <Chip x={1000} y={190} start={wf(scene, 3, 'biggest')} end={know} color={GRN} size={56}>biggest cube wins</Chip>
        <Label x={100} y={340} start={wf(scene, 4, 'too big')} color={RED} weight={900} size={52}>too big</Label>
        {ladder.map((k, idx) => {
          const at0 = ladderAt(idx);
          const struck = idx === 0 && f >= wf(scene, 4, 'too big');
          const crossed = idx >= 1 && idx <= 8 && f >= cross[idx - 1];
          const good = idx === 9 && f >= ok3;
          const col = struck || crossed ? RED : good ? OK : C.ink;
          return (
            <div key={k}>
              <div style={{ position: 'absolute', left: cx(idx), top: 430, width: CELL - 6, height: 92, boxSizing: 'border-box', borderRadius: 20, background: '#fff', border: `5px solid ${good ? OK : crossed || struck ? RED : C.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, at0, 8), transform: `translateY(${(1 - ease(f, at0, 10)) * 14}px)` }}>
                <Tex tex={`${k}^3`} size={56} color={col} />
              </div>
              {(crossed || good) && <div style={{ position: 'absolute', left: cx(idx), top: 530, width: CELL - 6, textAlign: 'center', fontSize: 56, fontWeight: 900, color: good ? OK : RED, opacity: ease(f, good ? ok3 : cross[idx - 1], 6) }}>{good ? '✓' : '✗'}</div>}
            </div>
          );
        })}
        {f >= cross[0] - 6 && f < ok3 + 30 && (
          <div style={{ position: 'absolute', left: cx(1 + done), width: CELL - 6, textAlign: 'center', top: 372, fontSize: 56, fontWeight: 900, color: GRN, lineHeight: 1 }}>▼</div>
        )}
        <EqSplit x={100} y={630} parts={[[T`3^3 =`, ok3], [T`27`, wf(scene, 5, 'twenty seven')]]} lastColor={OK} />
        <EqSplit x={100} y={740} parts={[[T`1350 \div 27 =`, wf(scene, 5, 'that goes')], [T`50`, wf(scene, 5, 'fifty')]]} lastColor={OK} />
        <Chip x={800} y={660} start={wf(scene, 5, 'same answer')} color={OK} soft size={52}>Same answer: 20 + 50 = 70</Chip>
      </Win>
      <Chip x={960} y={190} start={know} color={VIO} soft size={52}>Know your cubes? Double check</Chip>
    </>
  );
};

const Traps: SceneComponent = ({ scene }) => {
  const l = (i: number) => L(scene, i, 0);
  const hdr = (v: string, i: number, e: number) => <Chip x={150} y={185} start={l(i)} end={e} color={RED} size={60}>{v}</Chip>;
  const RX = 1150;
  const dEnd = wf(scene, 4, 'to'); // trap D stays up until "To multiply"
  const [ob] = sq(scene, 0, 'two', 'just one');
  const [ta] = sq(scene, 1, 'two', 'takes out the');
  const [fa] = sq(scene, 1, 'five', 'but only one');
  const [am] = sq(scene, 2, 'multiply', 'but');
  const [e5a] = sq(scene, 2, 'fifty', 'multiply by');
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} end={dEnd} />
      <Card x={100} y={165} w={1700} h={650} start={dEnd} color={VIO} />
      {hdr('B  52', 0, l(1))}{hdr('A  30', 1, l(2))}{hdr('E  100', 2, l(3))}{hdr('D  80', 3, dEnd)}
      {/* B: n = 2 */}
      <Win from={l(0)} to={l(1)}>
        <Tray x={150} y={300} start={l(0) + 20} p={2} tiles={[{ at: -20 }, { at: ob, add: true }]} label="2s" labelAt={-20} warn="✗ not full" warnAt={wf(scene, 0, 'two twos')} />
        <Tray x={150} y={450} start={l(0) + 20} p={3} tiles={[{ at: -20 }, { at: -20 }, { at: -20 }]} full={-20} label="3s" labelAt={-20} />
        <Tray x={150} y={600} start={l(0) + 20} p={5} tiles={[{ at: -20 }, { at: -20 }]} label="5s" labelAt={-20} warn="✗ not full" warnAt={wf(scene, 0, 'two fives')} />
        <EqSplit x={RX} y={300} parts={[[T`${vc('n')} =`, wf(scene, 0, 'n is')], [T`2`, wf(scene, 0, 'two', 0, 0, 2)]]} />
        <Eq x={RX} y={420} start={wf(scene, 0, 'two', 0, 4, 2)} tex={T`2 + 50 = 52`} />
      </Win>
      {/* A: m = 10 */}
      <Win from={l(1)} to={l(2)}>
        <Tray x={150} y={300} start={l(1) + 20} p={2} tiles={[{ at: -20, out: ta }]} label="2s" labelAt={-20} />
        <Tray x={150} y={450} start={l(1) + 20} p={3} tiles={[{ at: -20 }, { at: -20 }, { at: -20 }]} full={-20} label="3s" labelAt={-20} />
        <Tray x={150} y={600} start={l(1) + 20} p={5} tiles={[{ at: -20 }, { at: -20, out: fa }]} label="5s" labelAt={-20} warn="✗ one 5 stuck" warnAt={wf(scene, 1, 'other five')} />
        <EqSplit x={RX} y={300} parts={[[T`${vc('m')} =`, wf(scene, 1, 'm is')], [T`10`, wf(scene, 1, 'ten')]]} />
        <Eq x={RX} y={420} start={wf(scene, 1, 'ten', 0, 8)} tex={T`20 + 10 = 30`} />
      </Win>
      {/* E: 50 for both jobs */}
      <Win from={l(2)} to={l(3)}>
        <Eq x={RX} y={300} start={wf(scene, 2, 'uses fifty', 1)} tex={T`50 + 50 = 100`} />
        <Tray x={150} y={300} start={am} p={2} tiles={[{ at: -20 }, { at: e5a, add: true }]} label="2s" labelAt={-20} warn="✗ not full" warnAt={wf(scene, 2, 'twos')} />
        <Tray x={150} y={450} start={am} p={3} tiles={[{ at: -20 }, { at: -20 }, { at: -20 }]} full={-20} label="3s" labelAt={-20} />
        <Tray x={150} y={600} start={am} p={5} tiles={[{ at: -20 }, { at: -20 }, { at: e5a + 6, add: true }, { at: e5a + 12, add: true }]} label="5s" labelAt={-20} full={e5a + 14} warn="✗ not full" warnAt={wf(scene, 2, 'twos')} />
      </Win>
      {/* D: 30 used for n */}
      <Win from={l(3)} to={dEnd}>
        <Eq x={150} y={330} start={wf(scene, 3, 'thirty')} tex={T`30^3`} color={VIO} />
        <Label x={150} y={440} start={wf(scene, 3, 'number being cubed')} size={50}>the number being cubed</Label>
        <Eq x={620} y={330} start={wf(scene, 3, 'place of n')} tex={T`${vc('n')} = 30`} color={RED} />
        <Strike x={608} y={372} w={236} start={wf(scene, 3, 'place of n', 0, 10)} />
        <Eq x={RX} y={330} start={wf(scene, 3, 'thirty')} tex={T`30 + 50 = 80`} />
      </Win>
      <Chip x={250} y={330} start={wf(scene, 4, 'multiply')} color={GRN} size={64}>× fill the groups</Chip>
      <Chip x={250} y={500} start={wf(scene, 4, 'divide')} color={AMB} size={64}>÷ take out the leftovers</Chip>
    </>
  );
};

const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <Eq x={960} y={310} center start={wf(scene, 0, 'forty eight')} tex={T`48 \times ${vc('n')} = \text{cube}`} size={72} />
    <Eq x={960} y={450} center start={wf(scene, 1, 'forty eight')} tex={T`48 \div ${vc('m')} = \text{cube}`} size={72} />
    <Eq x={960} y={590} center start={wf(scene, 1, 'plus')} tex={T`${vc('n')} + ${vc('m')} = \,?`} size={76} />
    <Label x={960} y={730} center start={wf(scene, 0, 'smallest')} end={wf(scene, 1, 'smallest')}><V>n</V>: smallest positive integer</Label>
    <Label x={960} y={730} center start={wf(scene, 1, 'smallest')}><V>n</V>, <V>m</V>: smallest positive integers</Label>
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const e3 = L(scene, 3, 0);
  const e = lineEnd(scene, 5);
  const [a2, a2b, a2c, a2d] = [wf(scene, 0, 'four'), wf(scene, 0, 'four', 0, 6), wf(scene, 0, 'four', 0, 12), wf(scene, 0, 'twos', 0, 4)];
  const [m2a, m2b] = sq(scene, 1, 'more twos', 'need');
  const [m3a, m3b] = [wf(scene, 1, 'more threes', 0, -8), wf(scene, 1, 'more threes', 0, 4)];
  const tx = (t: string) => <Tex tex={t} size={60} />;
  const [p1, p2, p3] = sq(scene, 0, 'sixteen times three');
  return (
    <>
      <EqSplit x={100} y={160} parts={[[T`48 =`, wf(scene, 0, 'forty eight')], [T`16`, p1], [tx(T`\times`), p2], [tx(pc(3)), p3]]} />
      <Win to={e3}>
        <Tray x={100} y={270} start={a2} p={2} tiles={[{ at: a2 }, { at: a2b }, { at: a2c }, { at: a2d }, { at: m2a, add: true }, { at: m2b, add: true }]} full={a2c + 8} full2={m2b + 8} label="2s" labelAt={a2d + 6} />
        <Tray x={100} y={430} start={wf(scene, 0, 'one three')} p={3} tiles={[{ at: wf(scene, 0, 'one three', 1) }, { at: m3a, add: true }, { at: m3b, add: true }]} full={m3b + 8} label="3s" labelAt={wf(scene, 0, 'one three', 1) + 6} />
        <Chip x={1100} y={170} start={wf(scene, 1, 'multiply')} color={GRN} size={56}>× fill the groups</Chip>
        <EqSplit x={1100} y={290} parts={[[T`\textcolor{${BLU}}{4} \times \textcolor{${AMB}}{9} =`, wf(scene, 2, 'four')], [T`36`, wf(scene, 2, 'thirty six')]]} />
        <EqSplit x={1100} y={410} lastColor={OK} parts={[[T`${vc('n')} =`, wf(scene, 2, 'n is')], [T`36`, wf(scene, 2, 'thirty six', 0, 0, 1)]]} size={68} />
      </Win>
      <Tray x={100} y={270} start={e3} p={2} tiles={[{ at: -20 + e3 }, { at: e3 }, { at: e3 }, { at: e3, out: wf(scene, 3, 'extra two', 1) }]} full={wf(scene, 3, 'twos')} label="2s" labelAt={e3} />
      <Tray x={100} y={430} start={e3} p={3} tiles={[{ at: e3, out: wf(scene, 3, 'the three', 1) }]} label="3s" labelAt={e3} />
      <Chip x={1100} y={170} start={e3} color={AMB} size={56}>÷ take out the extras</Chip>
      <EqSplit x={1100} y={290} lastColor={OK} parts={[[T`${vc('m')} =`, wf(scene, 3, 'm is')], [<Tex key="p" tex={T`${pc(2)} \times ${pc(3)} =`} size={68} />, wf(scene, 3, 'm is')], [T`6`, wf(scene, 3, 'six')]]} size={68} />
      <EqSplit x={1100} y={410} parts={[[T`\text{left:}\ 8 =`, wf(scene, 3, 'eight')], [T`2^3`, wf(scene, 3, 'two cubed')]]} />
      <EqSplit x={100} y={700} parts={[[T`36 + {}\!`, wf(scene, 4, 'thirty six')], [T`6`, wf(scene, 4, 'six', 0, 0, 1)], [T`= \,?`, wf(scene, 4, 'is')]]} size={68} />
      <Confetti x={1500} y={700} start={e} seed={7} />
      <Badge x={1500} y={700} value="42" start={wf(scene, 5, 'forty two')} />
      <Chime start={e} />
    </>
  );
};

const Recap: SceneComponent = ({ scene }) => (
  <>
    <Tray x={100} y={190} start={L(scene, 0, 0.3)} p={5} glyph="p" tiles={[{ at: wf(scene, 0, 'prime') }, { at: wf(scene, 0, 'prime', 0, 6) }, { at: wf(scene, 0, 'prime', 0, 12) }]} full={wf(scene, 0, 'groups')} />
    <Label x={560} y={235} start={wf(scene, 0, 'groups')} size={60} weight={900}>every prime: a group of 3</Label>
    <div style={{ position: 'absolute', left: 100, top: 440, width: 800 }}><RecapCard start={wf(scene, 1, 'multiply')} color={GRN} head="× multiply" body="fill every group" /></div>
    <div style={{ position: 'absolute', left: 1000, top: 440, width: 820 }}><RecapCard start={wf(scene, 1, 'divide')} color={AMB} head="÷ divide" body="take out what doesn't fit" /></div>
    <SignOff start={at(scene, 2, 0.1)} text="Until next time!" />
  </>
);
const RecapCard: React.FC<{ start: number; color: string; head: string; body: string }> = ({ start, color, head, body }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ boxSizing: 'border-box', background: '#fff', border: `6px solid ${color}`, borderRadius: 30, padding: '24px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', ...fadeUp(f, start, 10) }}>
      <div style={{ fontSize: 64, fontWeight: 900, color }}>{head}</div>
      <div style={{ fontSize: 52, fontWeight: 800, marginTop: 10, whiteSpace: 'nowrap' }}>{body}</div>
    </div>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause1,
  'sol1-primes': SolPrimes,
  'sol1-multiply': SolMultiply,
  'sol1-divide': SolDivide,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the 1350 sign at the fork, × up and ÷ down to two plain cubes. No answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Which', <span key="r" style={{ color: RED }}>Road?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 330 }}>
      <Fork x={0} y={0} k={0.8} roadsAt={-20} upAt={-20} downAt={-20} cubesAt={-20} q />
    </div>
  </ThumbFrame>
);

export type { Scene };
