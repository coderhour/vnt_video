import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-01-ones-side-by-side';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';
const DK = '#087f55';

type Words = Record<string, [string, number][]>;
/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (words.json). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  let seen = 0;
  for (const [t, f] of ws) {
    if (t === w && seen++ === nth) return s.lines[i].from + f + off;
  }
  throw new Error(`word "${w}" #${nth} not in ${s.id}:${i}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = (WORDS as unknown as Words)[`${s.id}:${i}`];
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 56, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : 'left', transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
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

// ---------- digit tiles ----------
const tfs = (s: number) => Math.max(48, Math.round(s * 0.62));
const Tile: React.FC<{ x: number; y: number; s: number; d: string; start?: number; end?: number; dashed?: boolean }> = ({ x, y, s, d, start = 0, end = INF, dashed = false }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const blank = d === '?';
  const one = d === '1';
  const p = Math.min(1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: s, height: s, boxSizing: 'border-box', borderRadius: Math.round(s * 0.2), display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: blank ? 48 : tfs(s), fontWeight: 900, background: blank ? '#fff' : one ? GRN : NEU, color: blank ? MET : one ? '#fff' : C.ink,
      border: blank ? '5px dashed #b8bfd0' : dashed ? `5px dashed ${VIO}` : '0 solid transparent', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), transform: `scale(${0.6 + 0.4 * p})` }}>
      {blank ? '0/1' : d}
    </div>
  );
};
const rowX0 = (n: number, s: number, gap: number, cx: number) => cx - (n * s + (n - 1) * gap) / 2;
const TileRow: React.FC<{ digits: string; x0: number; y: number; s: number; gap?: number; starts?: number[]; start?: number; end?: number; dashedAt?: number[] }> = ({
  digits, x0, y, s, gap = 12, starts, start = 0, end = INF, dashedAt = [],
}) => (
  <>
    {digits.split('').map((d, i) => (
      <Tile key={i} x={x0 + i * (s + gap)} y={y} s={s} d={d} start={starts ? starts[i] : start} end={end} dashed={dashedAt.includes(i)} />
    ))}
  </>
);
const PairBox: React.FC<{ x0: number; y: number; s: number; gap?: number; i: number; j: number; start: number; end?: number; pulse?: boolean; color?: string }> = ({
  x0, y, s, gap = 12, i, j, start, end = INF, pulse = false, color = DK,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const k = pulse ? 1 + 0.03 * Math.sin(f / 5) : 1;
  const w = (j - i + 1) * s + (j - i) * gap + 22;
  return (
    <div style={{ position: 'absolute', left: x0 + i * (s + gap) - 11, top: y - 11, width: w, height: s + 22, boxSizing: 'border-box', border: `8px solid ${color}`, borderRadius: Math.round(s * 0.3), opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)), transform: `scale(${k})` }} />
  );
};
/** Outline every run of two or more 1s. */
const runs = (d: string): [number, number][] => {
  const out: [number, number][] = [];
  let i = 0;
  while (i < d.length) {
    if (d[i] === '1') {
      let j = i;
      while (j + 1 < d.length && d[j + 1] === '1') j++;
      if (j > i) out.push([i, j]);
      i = j + 1;
    } else i++;
  }
  return out;
};
const Tiny: React.FC<{ digits: string; x: number; y: number; s: number; start: number }> = ({ digits, x, y, s, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 4, opacity: ease(f, start, 8) }}>
      {digits.split('').map((d, i) => (
        <div key={i} style={{ width: s, height: s, borderRadius: 8, background: d === '1' ? GRN : NEU }} />
      ))}
    </div>
  );
};

// ---------- question card and choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number; vq?: boolean }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF, vq = false }) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 4);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, opacity: o }}>
      {vq ? (
        <>A string of {mk(m1, '8 digits')} uses only 0 and 1. How many such strings have {mk(m3, 'at least two 1s next to each other')}?</>
      ) : (
        <>A string of {mk(m1, '7 digits')} uses {mk(m2, 'only 0 and 1')}. How many such strings have {mk(m3, 'at least two 1s next to each other')}?</>
      )}
    </div>
  );
};
const CHOICES = ['34', '64', '94', '107', '120'];
const ChoiceRow: React.FC<{ cx: number; y: number; size: number; pulses?: number[]; greenAt?: number; end?: number }> = ({ cx, y, size, pulses = [], greenAt = INF, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const o = ease(f, 0, 4);
  return (
    <div style={{ position: 'absolute', left: cx, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: o * (1 - ease(f, end - 7, 7)), transform: 'translateX(-50%)' }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const S = 110, G = 12, x0 = rowX0(7, S, G, 960);
  return (
    <>
      <TileRow digits="0110100" x0={x0} y={330} s={S} gap={G} />
      <PairBox x0={x0} y={330} s={S} gap={G} i={1} j={2} start={0} pulse />
      <Label x={960} y={480} start={wd(scene, 0, 'seven-digit')} size={60} color={C.muted}>7 digits</Label>
      <Chip x={960} y={185} center start={wd(scene, 0, 'guess')} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const S = 110 - 34 * k, G = 12 - 2 * k;
  const x0 = rowX0(7, S, G, 960);
  const y = 330 - 190 * k;
  const pulses = [wd(scene, 3, 'thirty-four'), wd(scene, 3, 'sixty-four'), wd(scene, 3, 'ninety-four'), wd(scene, 3, 'one'), wd(scene, 3, 'twenty')];
  return (
    <>
      <TileRow digits="0110100" x0={x0} y={y} s={S} gap={G} />
      <PairBox x0={x0} y={y} s={S} gap={G} i={1} j={2} start={0} />
      <QCard x={60} y={255} w={1800} sz={52} m1={wd(scene, 1, 'string')} m2={wd(scene, 1, 'only')} m3={wd(scene, 2, 'at')} />
      <ChoiceRow cx={960} y={480} size={68} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const S = 110, G = 12, x0 = rowX0(7, S, G, 960), y = 320;
  const base = scene.lines[0].from;
  const starts = [115, 133, 143, 155, 172, 197, 210].map((t) => base + t);
  const L2 = at(scene, 1);
  const px = x0 + 1 * (S + G) + (2 * S + G) / 2;
  return (
    <>
      {'0110100'.split('').map((_, i) => <Tile key={i} x={x0 + i * (S + G)} y={y} s={S} d="?" start={0} end={starts[i] + 4} />)}
      <TileRow digits="0110100" x0={x0} y={y} s={S} gap={G} starts={starts} />
      <PairBox x0={x0} y={y} s={S} gap={G} i={1} j={2} start={wd(scene, 1, 'touch')} />
      <Label x={px} y={y + S + 40} start={wd(scene, 1, 'counts')} size={60} color={OK} weight={900}>counts ✓</Label>
      <Chip x={960} y={600} center start={L2 + 119} color={VIO} soft size={56}>one touching pair anywhere is enough</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={170} w={1240} sz={50} m1={0} m2={0} m3={0} />
    <ChoiceRow cx={680} y={470} size={60} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: flip ----------
const SolFlip: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const S = 110, G = 12, x0 = rowX0(7, S, G, 960);
  const ex = [['1100000', wd(scene, 1, 'show')], ['0001100', wd(scene, 1, 'anywhere')], ['1110110', wd(scene, 1, 'several')]] as const;
  return (
    <>
      <Win from={0} to={L1}>
        <TileRow digits="???????" x0={x0} y={240} s={S} gap={G} />
        {Array.from({ length: 7 }, (_, i) => (
          <Label key={i} x={x0 + i * (S + G) + S / 2} y={365} start={wd(scene, 0, 'options') + i * 5} size={56} color={GRN} weight={900}>×2</Label>
        ))}
        <EqSplit x={960} y={470} center size={92} parts={[[T`2^7 =`, wd(scene, 0, 'two', 1)], [T`128`, wd(scene, 0, 'twenty-eight')]]} lastColor={OK} />
      </Win>
      <Win from={L1} to={L2}>
        {ex.map(([d, t], r) => (
          <div key={r}>
            <TileRow digits={d} x0={330} y={215 + r * 130} s={80} gap={8} start={t} />
            {runs(d).map(([a, b], k) => <PairBox key={k} x0={330} y={215 + r * 130} s={80} gap={8} i={a} j={b} start={t + 10} />)}
          </div>
        ))}
        <Chip x={1250} y={340} start={wd(scene, 1, 'messy')} color={RED} soft size={64}>messy!</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <Label x={960} y={160} start={L2 + 2} size={64} weight={900}>128 strings</Label>
        <Card x={260} y={250} w={1400} h={390} start={L2 + 2} color={C.ink} />
        <div style={{ position: 'absolute', left: 266, top: 256, width: 694, height: 378, borderRadius: '24px 0 0 24px', background: 'rgba(245,159,10,0.14)', opacity: ease(useCurrentFrame(), L2 + 6, 10) }} />
        <div style={{ position: 'absolute', left: 960, top: 256, width: 694, height: 378, borderRadius: '0 24px 24px 0', background: 'rgba(33,196,93,0.14)', opacity: ease(useCurrentFrame(), wd(scene, 2, 'strings'), 10) }} />
        <Label x={610} y={380} start={L2 + 8} size={56} color={AMB} w={600}>touching pair</Label>
        <Label x={610} y={460} start={L2 + 12} size={110} color={AMB} weight={900}>?</Label>
        <Label x={1310} y={330} start={wd(scene, 2, 'safe')} size={72} color={OK} weight={900}>safe strings</Label>
        <Label x={1310} y={450} start={wd(scene, 2, 'no')} size={56} color={OK} w={600}>no two 1s touch</Label>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={330} center size={100} parts={[[T`\text{answer} =`, wd(scene, 3, 'answer')], [T`128`, wd(scene, 3, 'twenty-eight')], [T`- \text{safe}`, wd(scene, 3, 'minus')]]} lastColor={OK} />
        <Label x={960} y={500} start={wd(scene, 3, 'safe')} size={56} color={OK}>safe = no two 1s touch</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the growing table ----------
const TCX = { len: 150, z: 400, o: 650, tot: 900 };
const TY = (r: number) => 215 + (r - 1) * 84;
const YC = (r: number) => TY(r) + 42;
const Cell: React.FC<{ col: keyof typeof TCX; r: number; start: number; color?: string; ring?: string; children: React.ReactNode }> = ({ col, r, start, color = C.ink, ring, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = Math.min(1.1, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: TCX[col] - 100, top: TY(r), width: 200, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color, opacity: ease(f, start, 6), transform: `scale(${0.7 + 0.3 * p})` }}>
      {ring && <div style={{ position: 'absolute', inset: 8, border: `6px solid ${ring}`, borderRadius: 20 }} />}
      {children}
    </div>
  );
};
const Arrow: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number; color: string; end?: number; dash?: boolean }> = ({ x1, y1, x2, y2, start, color, end = INF, dash }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = ease(f, start, 16);
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
  const ux = dx / len, uy = dy / len;
  const ex = x1 + dx * p, ey = y1 + dy * p;
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, opacity: 1 - ease(f, end - 7, 7) }} width={1920} height={1080}>
      <g stroke={color} fill={color} strokeWidth={8} strokeLinecap="round">
        <line x1={x1} y1={y1} x2={ex} y2={ey} strokeDasharray={dash ? '16 12' : undefined} />
        <polygon points={`${ex},${ey} ${ex - ux * 26 - uy * 14},${ey - uy * 26 + ux * 14} ${ex - ux * 26 + uy * 14},${ey - uy * 26 - ux * 14}`} opacity={p > 0.8 ? 1 : 0} />
      </g>
    </svg>
  );
};
const SolGrow: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const hz = wd(scene, 0, 'last'), ht = wd(scene, 0, 'digit', 0, 8);
  const rowT = [wd(scene, 7, 'five'), wd(scene, 7, 'eight'), wd(scene, 7, 'thirteen'), wd(scene, 7, 'twenty-one'), wd(scene, 7, 'thirty-four')];
  const hd = (txt: string, x: number, start: number) => (
    <Label x={x} y={142} start={start} size={48} color={C.muted} weight={800}>{txt}</Label>
  );
  // tree geometry (right panel)
  const TS = 72;
  const kids = [{ d: '00', c: 1175 }, { d: '01', c: 1355 }, { d: '10', c: 1555 }, { d: '11', c: 1735 }];
  const kidStart = [wd(scene, 3, 'zero'), wd(scene, 3, 'one'), wd(scene, 3, 'both'), wd(scene, 3, 'gets')];
  kidStart[1] = wd(scene, 3, 'one');
  const flash = f >= wd(scene, 4, 'one', 0) && f < L(5);
  const treeEnd = L(5);
  return (
    <>
      {/* table frame */}
      <div style={{ position: 'absolute', left: 30, top: 205, width: 1010, height: 4, background: C.line, opacity: ease(f, wd(scene, 0, 'safe'), 10) }} />
      {[275, 525, 775].map((x) => <div key={x} style={{ position: 'absolute', left: x, top: 140, width: 3, height: 664, background: C.line, opacity: ease(f, hz, 10) }} />)}
      {hd('length', TCX.len, wd(scene, 0, 'safe'))}
      {hd('ends in 0', TCX.z, hz)}
      {hd('ends in 1', TCX.o, hz + 3)}
      {hd('total', TCX.tot, ht)}
      {/* L2 rule cards */}
      <Win from={L(1)} to={L(2)}>
        <Card x={1090} y={170} w={770} h={170} start={wd(scene, 1, 'always')} color={OK} />
        <Label x={1130} y={205} center={false} start={wd(scene, 1, 'always')} size={80} color={OK} weight={900}>+0</Label>
        <Label x={1330} y={225} center={false} start={wd(scene, 1, 'always')} size={58} color={C.ink}>always safe</Label>
        <Card x={1090} y={370} w={770} h={290} start={wd(scene, 1, 'a', 1)} color={VIO} />
        <Label x={1130} y={395} center={false} start={wd(scene, 1, 'a', 1)} size={80} color={VIO} weight={900}>+1</Label>
        <Label x={1330} y={415} center={false} start={wd(scene, 1, 'only')} size={52} color={C.ink}>only right after a 0</Label>
        <Tile x={1140} y={540} s={72} d="1" start={wd(scene, 1, 'only')} />
        <Label x={1230} y={545} center={false} start={wd(scene, 1, 'only')} size={64} color={C.ink}>→</Label>
        <Tile x={1320} y={540} s={72} d="1" start={wd(scene, 1, 'only')} />
        <Tile x={1398} y={540} s={72} d="1" start={wd(scene, 1, 'only')} />
        <Label x={1500} y={535} center={false} start={wd(scene, 1, 'only', 0, 6)} size={80} color={RED} weight={900}>✗</Label>
      </Win>
      {/* L3: length 1 */}
      <Cell col="len" r={1} start={wd(scene, 2, 'one')}>1</Cell>
      <Cell col="z" r={1} start={wd(scene, 2, 'one', 2)}>1</Cell>
      <Cell col="o" r={1} start={wd(scene, 2, 'one', 3)}>1</Cell>
      <Cell col="tot" r={1} start={wd(scene, 2, 'two')}>2</Cell>
      {/* tree */}
      <Win from={wd(scene, 2, 'zero')} to={treeEnd}>
        <Tile x={1265 - TS / 2} y={190} s={TS} d="0" start={wd(scene, 2, 'zero')} />
        <Tile x={1645 - TS / 2} y={190} s={TS} d="1" start={wd(scene, 2, 'one', 1)} />
        <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
          {kids.map((k, i) => {
            const root = i < 2 ? 1265 : 1645;
            const bad = k.d === '11';
            const p = ease(f, kidStart[i], 10);
            return <line key={k.d} x1={root} y1={266} x2={root + (k.c - root) * p} y2={266 + 90 * p} stroke={bad ? RED : GRN} strokeWidth={6} strokeDasharray={bad ? '10 8' : undefined} opacity={bad ? 0.45 : 1} />;
          })}
        </svg>
        {kids.map((k, i) => {
          const bad = k.d === '11';
          const x0 = k.c - (2 * TS + 6) / 2;
          return (
            <div key={k.d} style={{ opacity: bad && !flash ? 0.35 : 1 }}>
              <TileRow digits={k.d} x0={x0} y={360} s={TS} gap={6} start={kidStart[i]} />
              {bad && <PairBox x0={x0} y={360} s={TS} gap={6} i={0} j={1} start={flash ? wd(scene, 4, 'one', 0) : kidStart[i]} color={RED} />}
            </div>
          );
        })}
        <Label x={1735} y={455} start={wd(scene, 3, 'gets', 0, 4)} end={wd(scene, 4, 'thrown')} size={64} color={RED} weight={900}>✗</Label>
        <Label x={1735} y={455} start={wd(scene, 4, 'thrown')} end={treeEnd} size={48} color={RED} w={300}>thrown out</Label>
        <EqSplit x={1450} y={560} center size={84} parts={[[T`2 + 1 =`, wd(scene, 4, 'two')], [T`3`, wd(scene, 4, 'three')]]} lastColor={OK} />
      </Win>
      {/* L4-L5: row 2 */}
      <Cell col="len" r={2} start={wd(scene, 3, 'two')}>2</Cell>
      <Cell col="z" r={2} start={wd(scene, 3, 'two', 1)}>2</Cell>
      <Cell col="o" r={2} start={wd(scene, 4, 'one')}>1</Cell>
      <Cell col="tot" r={2} start={wd(scene, 4, 'three')}>3</Cell>
      {/* L6a/L6b: row 3, arrows */}
      <Cell col="len" r={3} start={wd(scene, 5, 'new')}>3</Cell>
      <Cell col="z" r={3} start={wd(scene, 5, 'total')} ring={OK}>3</Cell>
      <Cell col="o" r={3} start={wd(scene, 5, 'last', 1)} ring={VIO}>2</Cell>
      <Arrow x1={850} y1={YC(2)} x2={450} y2={YC(3) - 8} start={wd(scene, 5, 'last')} color={OK} />
      <Arrow x1={450} y1={YC(2) + 6} x2={610} y2={YC(3) - 10} start={wd(scene, 5, 'last', 1)} color={VIO} />
      <Arrow x1={850} y1={YC(1) + 6} x2={450} y2={YC(2) - 10} start={wd(scene, 6, 'total')} color={VIO} dash />
      <Win from={L(5)} to={L(7)}>
        <Card x={1090} y={200} w={770} h={170} start={wd(scene, 5, 'zero')} color={OK} />
        <Label x={1130} y={230} center={false} start={wd(scene, 5, 'zero')} size={54} color={C.ink}>new 0 endings = last total</Label>
        <Card x={1090} y={420} w={770} h={290} start={wd(scene, 5, 'new', 1)} color={VIO} />
        <Label x={1130} y={445} center={false} start={wd(scene, 5, 'new', 1)} size={48} color={C.ink}>new 1 endings = last 0 endings</Label>
        <Label x={1130} y={545} center={false} start={wd(scene, 6, 'two')} size={52} color={VIO} weight={900}>= total 2 lengths back</Label>
      </Win>
      {/* L7: totals fill down */}
      <Cell col="tot" r={3} start={wd(scene, 7, 'five')}>5</Cell>
      {[4, 5, 6, 7].map((r, i) => (
        <div key={r}>
          <Cell col="len" r={r} start={rowT[i + 1]}>{r}</Cell>
          <Cell col="tot" r={r} start={rowT[i + 1]} color={r === 7 ? OK : C.ink}>{[8, 13, 21, 34][i]}</Cell>
        </div>
      ))}
      <Chip x={1480} y={300} center start={wd(scene, 7, 'adds')} color={VIO} soft size={64}>a + b → next</Chip>
      {[0, 1, 2, 3, 4].map((k) => {
        const s = rowT[k];
        const e = k < 4 ? rowT[k + 1] : INF;
        const r = k + 1;
        const x = 985;
        return f >= s && f < e ? (
          <svg key={k} style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, s, 8) * (1 - ease(f, e - 6, 6)) }} width={1920} height={1080}>
            <g stroke={VIO} fill="none" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round">
              <path d={`M 960 ${YC(r) - 22} H ${x} V ${YC(r + 2)} H 962`} />
              <polygon points={`${948},${YC(r + 2)} ${966},${YC(r + 2) - 14} ${966},${YC(r + 2) + 14}`} fill={VIO} />
            </g>
            <text x={x + 24} y={(YC(r) + YC(r + 1)) / 2 + 16} fontSize={56} fontWeight={900} fill={VIO}>+</text>
          </svg>
        ) : null;
      })}
    </>
  );
};

// ---------- solution 1: reveal ----------
const SolReveal: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <Chip x={960} y={170} center start={wd(scene, 0, 'thirty-four')} color={OK} soft size={64}>34 safe strings</Chip>
      <EqSplit x={780} y={310} center size={120} parts={[[T`128 -`, wd(scene, 0, 'twenty-eight')], [T`34`, wd(scene, 0, 'thirty-four', 1)], [T`= 94`, L2]]} lastColor={OK} />
      <ChoiceRow cx={780} y={620} size={64} greenAt={L2} />
      <Confetti x={1560} y={400} start={L2} seed={5} />
      <Badge x={1560} y={400} value="94" start={L2} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: bricks ----------
const BS = 110, BG = 12;
const BX0 = 420;
const bx = (i: number) => BX0 + i * (BS + BG);
const Brick: React.FC<{ x: number; y: number; start: number; label?: string }> = ({ x, y, start, label = '10' }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 2 * BS + BG, height: BS, boxSizing: 'border-box', borderRadius: 26, border: `8px solid ${VIO}`, background: '#f1eeff', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900, color: VIO, letterSpacing: 18 }}>{label}</div>
  );
};
const SolBricks: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const y = 330;
  const d = '1010001';
  const t3 = wd(scene, 2, 'onto');
  const slide = ease(f, t3, 22);
  const fuse = [wd(scene, 3, 'each'), wd(scene, 3, 'its'), wd(scene, 3, 'make')];
  const L4 = at(scene, 3);
  const eight = wd(scene, 3, 'eight');
  return (
    <>
      <Label x={960} y={160} start={wd(scene, 0, 'sorted')} size={64} weight={900}>sort by the number of 1s</Label>
      <TileRow digits={d} x0={BX0} y={y} s={BS} gap={BG} />
      {/* L2: arrows from each 1 to the tile after it */}
      {[[0, wd(scene, 1, 'followed')], [2, wd(scene, 1, 'zero')]].map(([i, t]) => (
        <Arrow key={i} x1={bx(i) + BS / 2} y1={y + BS + 22} x2={bx(i + 1) + BS / 2 - 8} y2={y + BS + 22} start={t} color={OK} end={fuse[0]} />
      ))}
      <Tile x={bx(7)} y={y} s={BS} d="?" start={wd(scene, 1, 'except')} end={t3 + 4} />
      <Label x={bx(7) + BS / 2} y={y + BS + 10} start={wd(scene, 1, 'except')} end={t3} size={64} color={AMB} weight={900}>?</Label>
      <Arrow x1={bx(6) + BS / 2} y1={y + BS + 22} x2={bx(7) + BS / 2 - 8} y2={y + BS + 22} start={wd(scene, 1, 'last')} color={AMB} end={t3} />
      {/* L3: the extra 0 slides on */}
      {f >= t3 && (
        <div style={{ position: 'absolute', left: 0, top: 0, transform: `translateX(${(1 - slide) * 260}px)` }}>
          <Tile x={bx(7)} y={y} s={BS} d="0" start={t3} dashed />
        </div>
      )}
      <Arrow x1={bx(6) + BS / 2} y1={y + BS + 22} x2={bx(7) + BS / 2 - 8} y2={y + BS + 22} start={wd(scene, 2, 'now')} color={OK} end={fuse[0]} />
      {/* L4: bricks */}
      <Brick x={bx(0)} y={y} start={fuse[0]} />
      <Brick x={bx(2)} y={y} start={fuse[1]} />
      <Brick x={bx(6)} y={y} start={fuse[2]} />
      <Label x={bx(0) + BS + 6} y={y - 70} start={fuse[2]} size={52} color={VIO} weight={900}>bricks</Label>
      {f >= eight && (
        <svg style={{ position: 'absolute', left: 0, top: 0, opacity: ease(f, eight, 10) }} width={1920} height={1080}>
          <g stroke={MET} strokeWidth={7} fill="none" strokeLinecap="round">
            <path d={`M ${bx(0)} ${y + BS + 40} V ${y + BS + 62} H ${bx(7) + BS} V ${y + BS + 40}`} />
          </g>
        </svg>
      )}
      <Label x={(bx(0) + bx(7) + BS) / 2} y={y + BS + 74} start={eight} size={60} color={C.ink} weight={900}>8 spots</Label>
      <Label x={960} y={600} start={L4 + 2} end={L4} size={48}>{''}</Label>
    </>
  );
};

// ---------- solution 2: the tally ----------
const CY = [195, 265, 350, 510, 670];
const CHt = [70, 85, 160, 160, 85];
const VX = 1040, TS2 = 64, TG = 4;
const spot = (i: number) => VX + i * (TS2 + TG);
const RowBox: React.FC<{ r: number; start: number; x: number; w?: number; align?: 'left' | 'center'; children: React.ReactNode; color?: string; size?: number }> = ({ r, start, x, w = 460, align = 'left', children, color = C.ink, size = 54 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: CY[r], width: w, height: CHt[r], display: 'flex', alignItems: 'center', justifyContent: align === 'center' ? 'center' : 'flex-start', whiteSpace: 'nowrap', fontSize: size, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `translateY(${(1 - ease(f, start, 10)) * 12}px)` }}>{children}</div>
  );
};
const SpotBrick: React.FC<{ r: number; i: number; start: number }> = ({ r, i, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: spot(i), top: CY[r] + (CHt[r] - TS2) / 2, width: 2 * TS2 + TG, height: TS2, boxSizing: 'border-box', borderRadius: 16, border: `6px solid ${VIO}`, background: '#f1eeff', opacity: ease(f, start, 8), display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 8 }}>10</div>
  );
};
const SolCount: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L6 = at(scene, 5);
  const zrow = (r: number, start: number, skip: number[] = [], end = INF) =>
    Array.from({ length: 8 }, (_, i) => skip.includes(i) ? null : <Tile key={i} x={spot(i)} y={CY[r] + (CHt[r] - TS2) / 2} s={TS2} d="0" start={start} end={end} />);
  // row 2: the brick visits its 7 places
  const mv0 = wd(scene, 0, 'seven') + 8;
  const stepF = 8;
  const kAt = Math.min(6, Math.max(0, Math.floor((f - mv0) / stepF)));
  const ghosts = Array.from({ length: 7 }, (_, k) => k).filter((k) => k < kAt || (k === kAt && f > mv0 + 6 * stepF + 6));
  const bxk = spot(kAt);
  const g1 = wd(scene, 1, 'six', 1);
  const g2 = wd(scene, 2, 'five', 1);
  return (
    <Win from={0} to={L6}>
      <RowBox r={0} start={4} x={0} w={0}>{''}</RowBox>
      <Label x={40} y={132} center={false} start={2} size={48} color={C.muted}>bricks</Label>
      <Label x={540} y={132} center={false} start={2} size={48} color={C.muted}>pieces</Label>
      <Label x={900} y={132} start={2} size={48} color={C.muted}>ways</Label>
      {/* row 1: no bricks */}
      <RowBox r={0} start={wd(scene, 0, 'no')} x={40}>no bricks</RowBox>
      {zrow(0, wd(scene, 0, 'all'))}
      <RowBox r={0} start={wd(scene, 0, 'one')} x={800} w={200} align="center" color={GRN}>1</RowBox>
      {/* row 2: one brick */}
      <RowBox r={1} start={wd(scene, 0, 'one', 1)} x={40}>1 brick + 6 zeros</RowBox>
      {zrow(1, wd(scene, 0, 'one', 1))}
      {ghosts.map((k) => (
        <div key={k} style={{ position: 'absolute', left: spot(k), top: CY[1] + (CHt[1] - TS2) / 2 + TS2 + 6, width: 2 * TS2 + TG, height: 8, boxSizing: 'border-box', borderRadius: 4, border: `4px dashed ${VIO}`, opacity: 0.5 }} />
      ))}
      {f >= wd(scene, 0, 'one', 1) && (
        <div style={{ position: 'absolute', left: bxk, top: CY[1] + (CHt[1] - TS2) / 2, width: 2 * TS2 + TG, height: TS2, boxSizing: 'border-box', borderRadius: 16, border: `6px solid ${VIO}`, background: '#f1eeff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, color: VIO, letterSpacing: 8, opacity: ease(f, wd(scene, 0, 'one', 1), 8) }}>10</div>
      )}
      <RowBox r={1} start={wd(scene, 0, 'seven')} x={540} w={260}>7 pieces</RowBox>
      <RowBox r={1} start={wd(scene, 0, 'seven', 1)} x={800} w={200} align="center" color={GRN}>7</RowBox>
      <RowBox r={1} start={wd(scene, 0, 'seven', 1)} x={VX + 8 * (TS2 + TG) + 10} w={200} color={VIO}>×7</RowBox>
      {/* row 3: two bricks */}
      <RowBox r={2} start={wd(scene, 1, 'two')} x={40}>2 bricks + 4 zeros</RowBox>
      <RowBox r={2} start={wd(scene, 1, 'six')} x={540} w={260}>6 pieces</RowBox>
      <RowBox r={2} start={wd(scene, 1, 'pick')} x={1430} w={440} size={48} color={VIO}>pick 2 for bricks</RowBox>
      <RowBox r={2} start={wd(scene, 1, 'over')} x={1230} w={650} size={48} color={VIO} align="left"><span style={{ position: 'relative', top: 62 }}>÷2: same pair either order</span></RowBox>
      <RowBox r={2} start={g1} x={VX} w={400}>
        <Tex tex={T`\dfrac{6 \times 5}{2} =`} size={56} color={C.ink} />
      </RowBox>
      <RowBox r={2} start={wd(scene, 1, 'fifteen')} x={800} w={200} align="center" color={GRN}>15</RowBox>
      <RowBox r={2} start={wd(scene, 1, 'fifteen')} x={VX + 270} w={160} color={GRN}>15</RowBox>
      {/* row 4: three bricks */}
      <RowBox r={3} start={wd(scene, 2, 'three')} x={40}>3 bricks + 2 zeros</RowBox>
      <RowBox r={3} start={wd(scene, 2, 'five')} x={540} w={260}>5 pieces</RowBox>
      <RowBox r={3} start={wd(scene, 2, 'pick')} x={1430} w={440} size={48} color={VIO}>pick the 2 zeros</RowBox>
      <RowBox r={3} start={g2} x={VX} w={400}>
        <Tex tex={T`\dfrac{5 \times 4}{2} =`} size={56} color={C.ink} />
      </RowBox>
      <RowBox r={3} start={wd(scene, 2, 'ten')} x={800} w={200} align="center" color={GRN}>10</RowBox>
      <RowBox r={3} start={wd(scene, 2, 'ten')} x={VX + 270} w={160} color={GRN}>10</RowBox>
      {/* row 5: four bricks */}
      <RowBox r={4} start={wd(scene, 3, 'four')} x={40}>4 bricks</RowBox>
      <RowBox r={4} start={wd(scene, 3, 'eight')} x={540} w={260}>8 spots</RowBox>
      {[0, 1, 2, 3].map((k) => <SpotBrick key={k} r={4} i={2 * k} start={wd(scene, 3, 'fill') + k * 5} />)}
      <RowBox r={4} start={wd(scene, 3, 'one')} x={800} w={200} align="center" color={GRN}>1</RowBox>
      {/* L5: the sum */}
      <EqSplit x={960} y={766} center size={64} parts={[
        [T`1 +`, wd(scene, 4, 'one')], [T`7 +`, wd(scene, 4, 'seven')], [T`15 +`, wd(scene, 4, 'fifteen')],
        [T`10 +`, wd(scene, 4, 'ten')], [T`1`, wd(scene, 4, 'one', 1)], [T`= 34`, wd(scene, 4, 'thirty-four')],
      ]} lastColor={OK} />
    </Win>
  );
};
const SolCount2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  return (
    <>
      <Chip x={960} y={300} center start={Math.max(L6, wd(scene, 5, 'table'))} color={GRN} soft size={66}>Table: long strings</Chip>
      <Chip x={960} y={450} center start={wd(scene, 5, 'bricks')} color={VIO} soft size={66}>Bricks: sorted by number of 1s</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val} ✗</Chip>
  );
  const pcx = 150;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('34', 0, L1)}
      {hdr('107', wd(scene, 1, 'one'), L3)}
      {hdr('120', wd(scene, 3, 'one'), L6)}
      {hdr('64', wd(scene, 6, 'sixty-four'), INF)}
      {/* 34 */}
      <Label x={150} y={310} center={false} start={wd(scene, 0, 'counts')} end={L1} size={64} color={C.ink} weight={900}>34 = safe strings only</Label>
      <Chip x={150} y={450} start={wd(scene, 0, 'step')} end={L1} color={AMB} size={56}>next: subtract from all strings</Chip>
      {/* 107 */}
      <EqSplit x={150} y={300} end={L3} parts={[[W('safe count used:'), wd(scene, 1, 'used')], [T`21`, wd(scene, 1, 'twenty-one')]]} size={72} />
      <Label x={880} y={312} center={false} start={wd(scene, 1, 'six')} end={L3} size={56} color={RED} weight={900}>6 digits?</Label>
      <EqSplit x={150} y={430} end={L3} size={76} parts={[[T`128 -`, wd(scene, 2, 'twenty-eight')], [T`21`, wd(scene, 2, 'twenty-one')], [T`= 107`, wd(scene, 2, 'seven')]]} />
      <Chip x={150} y={560} start={wd(scene, 2, 'row')} end={L3} color={AMB} size={56}>one row too early</Chip>
      {/* 120 */}
      <EqSplit x={150} y={300} end={L4} size={72} parts={[[W('threw out only: fewer than'), wd(scene, 3, 'only')], [T`2`, wd(scene, 3, 'two')], [W('ones'), wd(scene, 3, 'ones')]]} />
      {Array.from({ length: 8 }, (_, n) => {
        const d = n === 0 ? '0000000' : Array.from({ length: 7 }, (_, j) => (j === n - 1 ? '1' : '0')).join('');
        return <Tiny key={n} digits={d} x={pcx + (n % 4) * 330} y={300 + Math.floor(n / 4) * 62} s={40} start={n === 0 ? wd(scene, 4, 'zeros') : wd(scene, 4, 'seven') + (n - 1) * 8} />;
      }).map((el, n) => <Win key={n} from={0} to={L5}>{el}</Win>)}
      <EqSplit x={150} y={450} end={L5} size={72} parts={[[T`1 +`, wd(scene, 4, 'plus')], [T`7 =`, wd(scene, 4, 'seven')], [T`8`, wd(scene, 4, 'eight')]]} />
      <EqSplit x={150} y={580} end={L5} size={72} parts={[[T`128 -`, wd(scene, 4, 'twenty-eight')], [T`8`, wd(scene, 4, 'eight', 1)], [T`= 120`, wd(scene, 4, 'twenty')]]} />
      <Win from={L5} to={L6}>
        <TileRow digits="1010000" x0={150} y={300} s={80} gap={8} starts={Array.from({ length: 7 }, (_, i) => wd(scene, 5, 'but') + 17 + i * 16)} />
        <Chip x={150} y={440} start={wd(scene, 5, 'two')} color={AMB} size={56}>2 ones</Chip>
        <Chip x={430} y={440} start={wd(scene, 5, 'touch')} color={RED} soft size={56}>not touching ✗</Chip>
      </Win>
      {/* 64 */}
      <EqSplit x={150} y={310} size={84} parts={[[W('half:'), wd(scene, 6, 'half')], [T`128 \div 2 =`, wd(scene, 6, 'twenty-eight')], [T`64`, wd(scene, 6, 'twenty-eight', 0, 14)]]} />
      <Chip x={150} y={470} start={wd(scene, 6, 'too')} color={AMB} size={56}>a guess: too few</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const S = 100, G = 12, x0 = rowX0(8, S, G, 960);
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <TileRow digits="????????" x0={x0} y={290} s={S} gap={G} />
      <Label x={960} y={420} start={wd(scene, 0, 'eight')} size={60} color={C.muted}>8 digits</Label>
      <Label x={960} y={520} start={wd(scene, 1, 'at')} size={60} w={1500}>at least two 1s next to each other?</Label>
      <Chip x={960} y={650} center start={wd(scene, 1, 'how')} color={GRN} size={64}>How many?</Chip>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => {
  const S = 100, G = 10;
  return (
    <>
      <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
      <QCard x={60} y={290} w={1240} sz={52} vq m1={0} m3={0} />
      <TileRow digits="????????" x0={rowX0(8, S, G, 680)} y={580} s={S} gap={G} />
      <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
    </>
  );
};

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const end = lineEnd(scene, 3);
  const L4 = at(scene, 3);
  const t21 = wd(scene, 1, 'twenty-one'), t34 = wd(scene, 1, 'thirty-four'), t55 = wd(scene, 1, 'fifty-five');
  const f = useCurrentFrame();
  const cell = (txt: string, y: number, start: number, color: string) => (
    <div style={{ position: 'absolute', left: 1300, top: y, width: 240, height: 84, boxSizing: 'border-box', border: `6px solid ${color}`, borderRadius: 20, background: '#fff', display: f >= start ? 'flex' : 'none', alignItems: 'center', justifyContent: 'center', fontSize: 58, fontWeight: 900, color, opacity: ease(f, start, 8), transform: `scale(${0.8 + 0.2 * Math.min(1, pop(f, start))})` }}>{txt}</div>
  );
  return (
    <>
      <EqSplit x={100} y={200} size={90} parts={[[T`2^8 =`, wd(scene, 0, 'two', 1)], [T`256`, wd(scene, 0, 'fifty-six')]]} lastColor={OK} />
      <EqSplit x={100} y={350} size={90} parts={[[T`21 +`, t21], [T`34 =`, t34], [T`55`, t55]]} lastColor={OK} />
      <EqSplit x={100} y={500} size={90} parts={[[T`256 -`, wd(scene, 2, 'fifty-six')], [T`55`, wd(scene, 2, 'fifty-five')], [T`= 201`, L4]]} lastColor={OK} />
      <Label x={1420} y={150} start={wd(scene, 1, 'safe')} size={52} color={C.muted}>safe counts</Label>
      <Label x={1420} y={235} start={wd(scene, 1, 'safe', 0, 4)} size={72} color={C.muted} weight={900}>…</Label>
      {cell('21', 310, t21, GRN)}
      {cell('34', 410, t34, GRN)}
      {cell('55', 510, t55, VIO)}
      <Confetti x={1620} y={720} start={L4} seed={9} />
      <Badge x={1620} y={720} value="201" start={L4} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={230} start={wd(scene, 0, 'when')} end={L2} size={72} weight={900} w={1500}>Pattern can be anywhere?</Label>
      <Label x={960} y={380} start={wd(scene, 0, 'count')} end={L2} size={64} weight={800} color={GRN} w={1500}>Count the strings that AVOID it, then subtract</Label>
      <Label x={960} y={230} start={wd(scene, 1, 'grow')} end={L3 + 400} size={72} weight={900} color={GRN} w={1500}>Grow the safe strings digit by digit</Label>
      <Label x={960} y={380} start={wd(scene, 1, 'each')} end={L3 + 400} size={64} weight={800} w={1500}>each count = the two before it, added</Label>
      <SignOff start={at(scene, 2, 0.1)} text="Happy coding!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-flip': SolFlip,
  'sol1-grow': SolGrow,
  'sol1-reveal': SolReveal,
  'sol2-bricks': SolBricks,
  'sol2-count': (p) => (
    <>
      <SolCount {...p} />
      <SolCount2 {...p} />
    </>
  ),
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the 7-tile strip with the touching pair outlined. No answer, no choices.
export const Thumb: React.FC = () => {
  const S = 88, G = 8, x0 = 0, y = 240;
  return (
    <ThumbFrame chip="AMC 8 Practice" lines={['Ones', <span key="u" style={{ color: RED }}>Collide?</span>]}>
      <div style={{ position: 'relative', width: 660, height: 560 }}>
        <TileRow digits="0110100" x0={x0} y={y} s={S} gap={G} start={-30} />
        <PairBox x0={x0} y={y} s={S} gap={G} i={1} j={2} start={-30} />
      </div>
    </ThumbFrame>
  );
};

export type { Scene };
