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

export const SLUG = '2026-12-24-pia-postage-amounts';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const TEAL = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] =>
  (WORDS as unknown as Words)[`${s.id}:${i}`].flatMap(([w, f]) => w.split('-').map((p): [string, number] => [p, f]));
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing, words.json). Throws when it isn't there. */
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
/** Frames of a run of spoken words in order (other words in between are skipped). */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const tk = toks(after);
    for (let k = 0; k + tk.length <= ws.length; k++) {
      if (tk.every((t, j) => ws[k + j][0] === t)) { cur = k + tk.length; break; }
    }
    if (!cur) throw new Error(`after "${after}" not in line ${i} of ${s.id}`);
  }
  return words.split(' ').map((w) => {
    let k = cur;
    while (k < ws.length && ws[k][0] !== w) k++;
    if (k >= ws.length) throw new Error(`word "${w}" not found in line ${i} of ${s.id}`);
    cur = k + 1;
    return s.lines[i].from + ws[k][1];
  });
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const W = (t: string) => <span>{t}</span>;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: size * 0.25, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: i === parts.length - 1 && lastColor ? lastColor : color }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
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
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${p})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; w?: number; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

/** Round number head (column or row of the table). */
const Head: React.FC<{ x: number; y: number; n: number; color: string; start: number }> = ({ x, y, n, color, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x - 45, top: y, width: 90, height: 90, borderRadius: '50%', background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 60, fontWeight: 900, transform: `scale(${Math.min(1.1, pop(f, start))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.18)' }}>{n}</div>
  );
};

/** A box that stays empty (dashed) until `at`, then shows the value. */
const AnsBox: React.FC<{ at: number; val: string; color?: string }> = ({ at: a, val, color = OK }) => {
  const f = useCurrentFrame();
  const on = f >= a;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 96, height: 84, boxSizing: 'border-box', padding: '0 14px', borderRadius: 16, border: on ? 'none' : `5px dashed ${MET}`, background: on ? color : 'transparent', color: '#fff', fontSize: 64, fontWeight: 900, transform: on ? `scale(${Math.min(1.12, pop(f, a))})` : 'none' }}>{on ? val : ''}</span>
  );
};

// ---------- stamps ----------
const SC: Record<number, string> = { 3: TEAL, 5: TEAL, 6: AMB, 8: VIO };
const SW = 110, SH = 130;
/** One stamp, top-left at (x, y); `sc` scales it (keep sc >= 0.75 so the "5¢" stays >= 48 px). */
const Stamp: React.FC<{ x: number; y: number; v: number; sc?: number; start?: number; end?: number; rot?: number }> = ({ x, y, v, sc = 1, start = 0, end = INF, rot = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = Math.min(1.08, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: SW, height: SH, transformOrigin: '0 0', transform: `scale(${sc * p}) rotate(${rot}deg)` }}>
      <div style={{ width: SW, height: SH, boxSizing: 'border-box', background: SC[v], borderRadius: 10, boxShadow: '0 5px 14px rgba(30,40,80,0.2)', padding: 9 }}>
        <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', border: '4px dashed rgba(255,255,255,0.9)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 64, fontWeight: 900, lineHeight: 1 }}>
          {v}¢
        </div>
      </div>
    </div>
  );
};
/** A row of stamps (values `vs`), popping one every `gap` frames from `start`. */
const Stamps: React.FC<{ x: number; y: number; vs: number[]; start: number; end?: number; gap?: number; sc?: number }> = ({ x, y, vs, start, end = INF, gap = 4, sc = 0.75 }) => (
  <>
    {vs.map((v, i) => (
      <Stamp key={i} x={x + i * (SW * sc + 8)} y={y} v={v} sc={sc} start={start + i * gap} end={end} />
    ))}
  </>
);

// ---------- the table: columns = how many 5s (0-4), rows = how many 8s (0-3) ----------
const GX = 340, GY = 310, CW = 240, CH = 100;
const VALS = [0, 1, 2, 3].map((e) => [0, 1, 2, 3, 4].map((f) => 5 * f + 8 * e));
type FxKind = 'green' | 'dig' | 'cross' | 'pulse' | 'dgreen' | 'dim';
type CellFx = { r: number; c: number; at: number; to?: number; kind: FxKind; color?: string };
type GridProps = { x: number; y: number; cw: number; ch: number; sz?: number; start?: number; shown?: number[][]; fx?: CellFx[]; end?: number };
/** The 4 x 5 table. `shown[r][c]` = frame the value appears (default: always). */
const Grid: React.FC<GridProps> = ({ x, y, cw, ch, sz = 56, start = 0, shown, fx = [], end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {VALS.map((row, r) => row.map((v, c) => {
        const show = f >= (shown ? shown[r][c] : -999);
        let bg = '#fff', border = '3px solid #dfe3ec', sc = 1, op = 1, dig: string | null = null, cross = false;
        for (const e of fx.filter((q) => q.r === r && q.c === c && f >= q.at && f < (q.to ?? INF)).sort((a, b) => a.at - b.at)) {
          const pl = Math.sin(Math.PI * Math.min(1, Math.max(0, (f - e.at) / 20)));
          if (e.kind === 'green') { border = `5px solid ${OK}`; bg = 'rgba(33,196,93,0.22)'; sc = 1 + 0.08 * pl; }
          if (e.kind === 'dgreen') { border = `5px dashed ${OK}`; bg = 'rgba(33,196,93,0.08)'; }
          if (e.kind === 'pulse') { border = `5px solid ${AMB}`; sc = 1 + 0.14 * pl; }
          if (e.kind === 'dig') dig = e.color ?? AMB;
          if (e.kind === 'cross') { border = `5px solid ${RED}`; bg = 'rgba(239,67,67,0.14)'; cross = true; }
          if (e.kind === 'dim') op = 0.25;
        }
        const s = String(v);
        return (
          <div key={`${r}-${c}`} style={{ position: 'absolute', left: x + c * cw + 4, top: y + r * ch + 4, width: cw - 8, height: ch - 8, boxSizing: 'border-box', background: bg, border, borderRadius: 14, opacity: op, transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: sz, fontWeight: 800, color: C.ink }}>
            {show && (
              <span style={{ opacity: ease(f, shown ? shown[r][c] : -999, 6), display: 'inline-flex', textDecoration: cross ? `line-through ${RED} 6px` : 'none' }}>
                {dig ? <>{s.slice(0, -1)}<span style={{ background: dig, color: '#fff', borderRadius: 10, padding: '0 8px' }}>{s.slice(-1)}</span></> : s}
              </span>
            )}
            {cross && <svg width={cw - 8} height={ch - 8} style={{ position: 'absolute', left: -5, top: -5 }}><line x1={20} y1={16} x2={cw - 28} y2={ch - 24} stroke={RED} strokeWidth={8} strokeLinecap="round" /><line x1={cw - 28} y1={16} x2={20} y2={ch - 24} stroke={RED} strokeWidth={8} strokeLinecap="round" /></svg>}
          </div>
        );
      }))}
    </div>
  );
};
const cellStarts = (rows: number[][]) => rows;
const ALL: number[][] = [0, 1, 2, 3].map(() => [0, 1, 2, 3, 4].map(() => -999));

/** Column heads (0-4, teal) and row heads (0-3, purple) of the big table. */
const Heads: React.FC<{ cols?: number[]; rows?: number[]; labels?: boolean; labelStart?: [number, number] }> = ({ cols = [-99, -99, -99, -99, -99], rows = [-99, -99, -99, -99], labels = true, labelStart = [-99, -99] }) => (
  <>
    {cols.map((st, i) => <Head key={`c${i}`} x={GX + i * CW + CW / 2} y={GY - 100} n={i} color={TEAL} start={st} />)}
    {rows.map((st, i) => <Head key={`r${i}`} x={GX - 90} y={GY + i * CH + (CH - 90) / 2} n={i} color={VIO} start={st} />)}
    {labels && <Label x={GX + 2.5 * CW} y={GY - 175} center start={labelStart[0]} size={52} color={TEAL}>how many 5s</Label>}
    {labels && <Label x={40} y={GY - 78} start={labelStart[1]} size={52} color={VIO}>how many 8s</Label>}
  </>
);

// ---------- question card and choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m?: number[]; dim?: number; start?: number }> = ({ x = 60, y = 150, w, sz, m = [INF, INF, INF, INF], dim = 1, start = 0 }) => {
  const f = useCurrentFrame();
  const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) * dim }}>
      Pia has {mk(m[0], 'four 5-cent stamps')} and {mk(m[1], 'three 8-cent stamps')}. How many {mk(m[2], 'different amounts')} of postage can she make using {mk(m[3], 'one or more')} of these stamps?
    </div>
  );
};
const CHOICES = ['7', '12', '17', '18', '19'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', flexDirection: 'row', gap: 22, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 4 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', alignSelf: 'flex-start', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 26px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const t = wf(s, 0, 'stamp');
  return (
    <>
      <div style={{ position: 'absolute', left: 240, top: 250, width: 780, height: 400, boxSizing: 'border-box', background: '#f3e5d0', border: '8px solid #b98a5a', borderRadius: 28, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', opacity: ease(f, 0, 8) }} />
      <Label x={630} y={185} center start={wf(s, 0, 'opens')} size={56} color="#8a5f2e">stamp drawer</Label>
      <Stamps x={285} y={300} vs={[5, 5, 5, 5]} start={t} gap={5} sc={1} />
      <Stamps x={285} y={470} vs={[8, 8, 8]} start={t + 22} gap={5} sc={1} />
      <Label x={1080} y={340} start={wf(s, 0, 'how')} size={96} weight={900} color={MET}>→</Label>
      <div style={{ position: 'absolute', left: 1230, top: 280, width: 520, height: 330, boxSizing: 'border-box', background: '#fff', border: '6px solid #cfd4e2', borderRadius: 18, boxShadow: '0 8px 24px rgba(30,40,80,0.12)', opacity: ease(f, wf(s, 0, 'how'), 10) }}>
        <div style={{ position: 'absolute', right: 22, top: 22, width: 90, height: 108, border: `5px dashed ${MET}`, borderRadius: 8 }} />
      </div>
      <Label x={1380} y={380} start={wf(s, 0, 'much')} size={96} weight={900} color={VIO}>? ¢</Label>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene: s }) => {
  const pulses = sq(s, 3, 'seven twelve seventeen eighteen nineteen');
  return (
    <>
      <QCard w={1800} sz={48} y={150} m={[wf(s, 1, 'four'), wf(s, 1, 'three'), wf(s, 2, 'different'), wf(s, 2, 'one')]} />
      <ChoiceRow x={60} y={440} size={54} pulses={pulses} />
      <Stamps x={60} y={620} vs={[5, 5, 5, 5]} start={wf(s, 1, 'four')} gap={6} />
      <Stamps x={620} y={620} vs={[8, 8, 8]} start={wf(s, 1, 'three')} gap={6} />
      <Label x={60} y={740} start={wf(s, 1, 'four')} size={48} color={MET}>four 5¢ stamps</Label>
      <Label x={620} y={740} start={wf(s, 1, 'three')} size={48} color={MET}>three 8¢ stamps</Label>
    </>
  );
};

/** Pia's seven stamps, still. */
const AllStamps: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <>
    <Stamps x={x} y={y} vs={[5, 5, 5, 5]} start={-99} />
    <Stamps x={x + 430} y={y} vs={[8, 8, 8]} start={-99} />
  </>
);

// ---------- asked ----------
const Asked: SceneComponent = ({ scene: s }) => (
  <>
    <QCard w={1800} sz={48} y={150} dim={0.85} />
    <ChoiceRow x={60} y={395} size={48} />
    <AllStamps x={1080} y={385} />
    <Stamp x={60} y={520} v={5} start={wf(s, 0, 'five')} />
    <Stamp x={200} y={520} v={8} start={wf(s, 0, 'eight')} />
    <EqSplit x={390} y={545} size={68} parts={[[T`5 + 8`, wf(s, 0, 'eight')], [T`= 13`, wf(s, 0, 'thirteen')]]} />
    <Chip x={60} y={720} start={wf(s, 1, 'counting')} color={TEAL} soft size={52}>count amounts, once each</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={490} size={48} />
    <AllStamps x={60} y={650} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const Sol1Table: SceneComponent = ({ scene: s }) => {
  const cols = sq(s, 1, 'zero one two three four');
  const rows = sq(s, 2, 'zero one two three');
  return (
    <>
      <Grid x={GX} y={GY} cw={CW} ch={CH} start={wf(s, 0, 'table')} shown={cellStarts(ALL).map((r) => r.map(() => INF))} />
      <Heads cols={cols} rows={rows} labelStart={[wf(s, 1, 'fives'), wf(s, 2, 'eights')]} />
    </>
  );
};

const Sol1Fill: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const shown = [
    sq(s, 0, 'zero five ten fifteen twenty'),
    sq(s, 1, 'eight thirteen eighteen twenty twenty', 'so'),
    sq(s, 2, 'sixteen twenty twenty thirty thirty'),
    sq(s, 3, 'twenty twenty thirty thirty forty'),
  ];
  const heads = [-99, -99, -99, -99, -99];
  const plus = (r: number, st: number, en: number) => (
    <Chip key={r} x={GX + 5 * CW + 20} y={GY + r * CH - 42} start={st} end={en} color={VIO} size={52}>+8 ↓</Chip>
  );
  return (
    <>
      <Grid x={GX} y={GY} cw={CW} ch={CH} start={-99} shown={shown} />
      <Heads cols={heads} rows={heads.slice(0, 4)} labelStart={[-99, -99]} />
      {plus(1, wf(s, 1, 'adds'), L(2))}
      {plus(2, wf(s, 2, 'again'), L(3))}
      {plus(3, wf(s, 3, 'last'), INF)}
    </>
  );
};

const Sol1Count: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const dg = sq(s, 1, 'zeros threes ones fours');
  const tags = ['0, 5', '3, 8', '1, 6', '4, 9'];
  const dcol = [AMB, VIO, TEAL, RED];
  const fx: CellFx[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) fx.push({ r, c, at: dg[r], kind: 'dig', color: dcol[r] });
  const pulse = wf(s, 3, 'zero');
  fx.push({ r: 0, c: 0, at: pulse, to: wf(s, 4, 'cross'), kind: 'pulse' });
  fx.push({ r: 0, c: 0, at: wf(s, 4, 'cross'), kind: 'cross' });
  const heads = [-99, -99, -99, -99, -99];
  const end = lineEnd(s, 5);
  return (
    <>
      <Grid x={GX} y={GY} cw={CW} ch={CH} start={-99} fx={fx} />
      <Heads cols={heads} rows={heads.slice(0, 4)} labelStart={[-99, -99]} />
      {tags.map((t, r) => (
        <Chip key={r} x={GX + 5 * CW + 20} y={GY + r * CH + 6} start={dg[r]} color={dcol[r]} soft size={48}>{t}</Chip>
      ))}
      <Chip x={GX} y={724} start={wf(s, 2, 'nothing')} end={L(3)} color={OK} soft size={52}>no matches</Chip>
      <EqSplit x={60} y={735} size={68} end={wf(s, 4, 'leaves') - 1} parts={[[T`4 \times 5`, wf(s, 3, 'four')], [T`= 20`, wf(s, 3, 'twenty')]]} />
      <EqSplit x={60} y={735} size={68} parts={[[T`20 \mathbin{-} 1 =`, wf(s, 4, 'leaves')], [<AnsBox key="b" at={wf(s, 5, 'nineteen')} val="19" />, wf(s, 4, 'leaves')]]} />
      <div style={{ position: 'absolute', left: 900, top: 745, opacity: ease(f, L(5), 8) }}>
        <ChoiceRow x={0} y={0} size={48} greenAt={wf(s, 5, 'choice')} start={L(5)} />
      </div>
      <Confetti x={1400} y={740} start={end} seed={4} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Pick: React.FC<{ x: number; y: number; n: number; v: number; start: number; end: number; cols: string }> = ({ x, y, n, v, start, end, cols }) => (
  <>
    <Stamp x={x} y={y} v={v} sc={0.75} start={-99} />
    {Array.from({ length: n }, (_, i) => (
      <Chip key={i} x={x + 120 + i * 112} y={y + 6} start={start + ((end - start) * i) / Math.max(1, n - 1)} color={cols} soft size={56}>{i}</Chip>
    ))}
  </>
);

const Sol2: SceneComponent = ({ scene: s }) => {
  const L = (i: number) => at(s, i);
  const e8 = sq(s, 4, 'eight sixteen twenty');
  const w2 = wf(s, 5, 'twenty');
  return (
    <>
      <Win from={0} to={L(3)}>
        <Pick x={60} y={175} n={5} v={5} start={wf(s, 1, 'zero')} end={wf(s, 1, 'four')} cols={TEAL} />
        <Label x={190} y={193} start={wf(s, 0, 'two')} end={L(1)} size={56} color={TEAL}>how many?</Label>
        <Label x={190} y={328} start={wf(s, 0, 'two')} end={L(1)} size={56} color={VIO}>how many?</Label>
        <Label x={760} y={195} start={wf(s, 1, 'five choices')} size={56} color={TEAL}>5 choices</Label>
        <Pick x={60} y={310} n={4} v={8} start={wf(s, 1, 'zero', 0, 0, 1)} end={wf(s, 1, 'three')} cols={VIO} />
        <Label x={640} y={330} start={wf(s, 1, 'four choices')} size={56} color={VIO}>4 choices</Label>
        <EqSplit x={60} y={470} size={72} parts={[[T`5\;\times`, wf(s, 2, 'five')], [T`4`, wf(s, 2, 'four')], [T`= 20`, wf(s, 2, 'twenty')], [W('mixes'), wf(s, 2, 'mixes')]]} />
        <Label x={60} y={600} start={wf(s, 2, 'could')} size={52} color={AMB}>same amount twice?</Label>
      </Win>
      <Win from={L(3)} to={w2}>
        <Stamp x={470} y={180} v={8} start={wf(s, 3, 'eights')} />
        <Label x={600} y={205} start={wf(s, 3, 'eights')} size={64} color={VIO}>× ?</Label>
        <Label x={575} y={335} center start={wf(s, 3, 'eights')} size={48} color={VIO}>extra 8s</Label>
        <Stamp x={1240} y={180} v={5} start={wf(s, 3, 'fives')} />
        <Label x={1370} y={205} start={wf(s, 3, 'fives')} size={64} color={TEAL}>× ?</Label>
        <Label x={1345} y={335} center start={wf(s, 3, 'fives')} size={48} color={TEAL}>extra 5s</Label>
        <Chip x={960} y={200} center start={wf(s, 3, 'same')} color={AMB} soft size={52}>same cents?</Chip>
        {[8, 16, 24].map((v, i) => (
          <div key={v}>
            <Chip x={340 + i * 620} y={480} center start={e8[i]} color={VIO} soft size={60}>{v}</Chip>
            <Label x={340 + i * 620} y={600} center start={wf(s, 4, 'none')} size={48} color={RED}>not a multiple of 5</Label>
          </div>
        ))}
      </Win>
      <Win from={w2} to={INF}>
        <EqSplit x={960} y={230} center size={84} lastColor={OK} parts={[[T`20`, w2], [T`-\;1`, wf(s, 5, 'away')], [T`= 19`, wf(s, 5, 'nineteen')]]} />
        <Label x={960} y={400} center start={wf(s, 5, 'different')} size={56} color={MET}>all 20 amounts are different</Label>
        <Chip x={960} y={520} center start={wf(s, 6, 'too')} color={VIO} soft size={56}>too many stamps for a table?</Chip>
      </Win>
    </>
  );
};

// ---------- traps ----------
const TABS = [['A', '7'], ['B', '12'], ['D', '18'], ['C', '17']];
const TGX = 980, TGY = 250, TCW = 140, TCH = 100;
const Traps: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const cases: [number, number][] = [[0, L(1)], [L(1), L(3)], [L(3), L(3) + wf(s, 3, 'seventeen') - L(3)], [wf(s, 3, 'seventeen'), INF]];
  const fx: CellFx[] = [];
  // A: only the top row and the left column, without 0
  for (let c = 1; c < 5; c++) fx.push({ r: 0, c, at: wf(s, 0, 'four'), to: L(1), kind: 'green' });
  for (let r = 1; r < 4; r++) fx.push({ r, c: 0, at: wf(s, 0, 'three'), to: L(1), kind: 'green' });
  // B: the inner 4 x 3 block, then 5 alone
  for (let r = 1; r < 4; r++) for (let c = 1; c < 5; c++) fx.push({ r, c, at: wf(s, 1, 'always'), to: L(2), kind: 'green' });
  fx.push({ r: 0, c: 1, at: wf(s, 2, 'alone'), to: L(3), kind: 'pulse' });
  // D / C
  const dg = [AMB, VIO, TEAL, RED];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) fx.push({ r, c, at: wf(s, 4, 'last'), kind: 'dig', color: dg[r] });
  const tags = ['0, 5', '3, 8', '1, 6', '4, 9'];
  return (
    <>
      {TABS.map(([l, v], i) => {
        const [a, b] = cases[i];
        const on = f >= a && f < b;
        return (
          <div key={l} style={{ position: 'absolute', left: 60 + i * 235, top: 140, background: on ? RED : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${RED}`, borderRadius: 999, padding: '4px 26px', fontSize: 48, fontWeight: 900, whiteSpace: 'nowrap', opacity: on ? 1 : 0.4, transform: `scale(${on ? 1 + 0.05 * ease(f, a, 8) : 1})` }}>
            {l} {v}
          </div>
        );
      })}
      <Card x={60} y={235} w={880} h={560} start={0} color={RED} />
      <Grid x={TGX} y={TGY} cw={TCW} ch={TCH} sz={48} start={0} fx={fx} />
      {tags.map((t, r) => (
        <Chip key={r} x={TGX + 5 * TCW + 14} y={TGY + r * TCH + 6} start={wf(s, 4, 'last')} color={dg[r]} soft size={48}>{t}</Chip>
      ))}
      {/* A */}
      <Win from={0} to={L(1)}>
        <EqSplit x={95} y={270} size={72} color={RED} parts={[[T`7 =`, wf(s, 0, 'seven')], [T`4`, wf(s, 0, 'four')], [T`+\;3`, wf(s, 0, 'three')]]} />
        <Label x={95} y={420} start={wf(s, 0, 'never')} w={800} size={52}>never mixed 5s with 8s</Label>
        <Label x={95} y={570} start={wf(s, 0, 'never')} w={800} size={48} color={MET}>only the top row and left column</Label>
      </Win>
      {/* B */}
      <Win from={L(1)} to={L(3)}>
        <EqSplit x={95} y={270} size={72} color={RED} parts={[[T`12 =`, wf(s, 1, 'twelve')], [T`4`, wf(s, 1, 'four')], [T`\times\;3`, wf(s, 1, 'times')]]} />
        <Label x={95} y={400} start={wf(s, 1, 'always')} w={800} size={52}>always both kinds</Label>
        <Stamp x={95} y={560} v={5} sc={0.9} start={wf(s, 2, 'stamp')} />
        <Label x={235} y={575} start={wf(s, 2, 'alone')} w={700} size={52} color={OK}>5¢ alone is fine ✓</Label>
        <Label x={95} y={700} start={wf(s, 2, 'zero')} w={800} size={48} color={MET}>zero of a kind is a choice</Label>
      </Win>
      {/* D, C */}
      <Win from={L(3)} to={INF}>
        <EqSplit x={95} y={270} size={68} color={RED} parts={[[T`19 \mathbin{-} 1 = 18`, wf(s, 3, 'eighteen')]]} />
        <EqSplit x={95} y={380} size={68} color={RED} parts={[[T`19 \mathbin{-} 2 = 17`, wf(s, 3, 'seventeen')]]} />
        <Label x={95} y={500} start={wf(s, 3, 'pair')} w={800} size={52}>matching pairs?</Label>
        <Chip x={95} y={640} start={wf(s, 4, 'no')} color={OK} soft size={52}>no matches</Chip>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VQ: React.FC<{ x?: number; y?: number; w: number; start?: number }> = ({ x = 60, y = 150, w, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, start, 8), opacity: ease(f, start, 8) }}>
      You have five 3-cent stamps and two 6-cent stamps. How many different amounts can you make using one or more of them?
    </div>
  );
};
const Variant: SceneComponent = ({ scene: s }) => (
  <>
    <VQ w={1800} start={at(s, 1)} />
    <Stamps x={200} y={480} vs={[3, 3, 3, 3, 3]} start={wf(s, 0, 'five')} gap={6} sc={1} />
    <Stamps x={1000} y={480} vs={[6, 6]} start={wf(s, 0, 'two')} gap={6} sc={1} />
    <Label x={200} y={640} start={wf(s, 0, 'five')} size={52} color={TEAL}>five 3¢ stamps</Label>
    <Label x={1000} y={640} start={wf(s, 0, 'two')} size={52} color={AMB}>two 6¢ stamps</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VQ w={1240} y={170} />
    <Stamps x={60} y={480} vs={[3, 3, 3, 3, 3]} start={0} gap={0} sc={0.75} />
    <Stamps x={600} y={480} vs={[6, 6]} start={0} gap={0} sc={0.75} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const SX = 240, SS = 160, SY = 420;
const VarAnswer: SceneComponent = ({ scene: s }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(s, i);
  const three = sq(s, 3, 'reach every multiple three up fifteen');
  void three;
  const lo = wf(s, 3, 'reach'), hi = wf(s, 3, 'fifteen');
  const six = sq(s, 4, 'eighteen twenty twenty twenty');
  const at3 = (i: number) => lo + ((hi - lo) * i) / 4;
  const vals = [3, 6, 9, 12, 15, 18, 21, 24, 27];
  const startOf = (i: number) => (i < 5 ? at3(i) : six[i - 5]);
  const end = lineEnd(s, 6);
  return (
    <>
      <Win from={0} to={L(2)}>
        <Stamp x={705} y={270} v={3} start={wf(s, 0, 'threes')} />
        <Stamp x={835} y={270} v={3} start={wf(s, 0, 'threes', 0, 4)} />
        <Label x={1010} y={290} start={wf(s, 0, 'worth')} size={72} weight={900}>=</Label>
        <Stamp x={1105} y={270} v={6} start={wf(s, 0, 'six')} />
      </Win>
      <Label x={960} y={160} center start={wf(s, 1, 'multiple')} size={64} weight={900} color={TEAL}>multiples of 3</Label>
      <EqSplit x={960} y={250} center size={80} parts={[[T`15`, wf(s, 2, 'fifteen')], [T`+\;12`, wf(s, 2, 'twelve')], [T`= 27`, wf(s, 2, 'twenty')]]} />
      <Win from={L(2)} to={L(3)}>
        <Stamps x={583} y={420} vs={[3, 3, 3, 3, 3]} start={wf(s, 2, 'fifteen')} gap={2} />
        <Label x={805} y={540} center start={wf(s, 2, 'fifteen')} size={56} color={TEAL}>15¢</Label>
        <Stamps x={1155} y={420} vs={[6, 6]} start={wf(s, 2, 'twelve')} gap={2} />
        <Label x={1242} y={540} center start={wf(s, 2, 'twelve')} size={56} color={AMB}>12¢</Label>
      </Win>
      {vals.map((v, i) => {
        const st = startOf(i);
        const on = f >= st;
        const sx = f >= L(3) ? 1 : 0;
        if (!sx) return null;
        const col = i < 5 ? TEAL : AMB;
        return (
          <div key={v} style={{ position: 'absolute', left: SX + i * SS, top: SY, width: 140, height: 90, boxSizing: 'border-box', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900, color: '#fff', background: on ? col : 'transparent', border: on ? 'none' : `4px dashed ${MET}`, opacity: ease(f, L(3), 8), transform: on ? `scale(${Math.min(1.1, pop(f, st))})` : 'none' }}>{on ? v : ''}</div>
        );
      })}
      <Label x={SX + 5.5 * SS + 70} y={530} center start={six[0]} size={48} color={AMB}>one 6</Label>
      <Label x={SX + 7.5 * SS + 70} y={530} center start={six[2]} size={48} color={AMB}>two 6s</Label>
      <EqSplit x={960} y={650} center size={84} parts={[[T`27`, wf(s, 5, 'twenty')], [T`\div\;3 =`, wf(s, 5, 'divided')], [<span key="n" style={{ display: 'inline-block', background: OK, color: '#fff', borderRadius: 18, padding: '0 30px', fontSize: 72, fontWeight: 900 }}>9</span>, wf(s, 6, 'nine')]]} />
      <Label x={960} y={770} center start={wf(s, 6, 'amounts')} size={56} color={OK}>9 amounts</Label>
      <Confetti x={1500} y={650} start={end} seed={7} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene: s }) => (
  <>
    <Card x={120} y={190} w={1680} h={170} start={wf(s, 0, 'multiply')} color={VIO} />
    <Label x={960} y={235} center start={wf(s, 0, 'multiply')} size={60} weight={900}>multiply the choices → check for matches</Label>
    <Card x={100} y={450} w={800} h={300} start={wf(s, 1, 'none')} color={OK} />
    <Label x={140} y={480} start={wf(s, 1, 'none')} size={60} weight={900} color={OK}>no match</Label>
    <Label x={140} y={580} w={720} start={wf(s, 1, 'away')} size={52}>take away the empty mix</Label>
    <Card x={1020} y={450} w={800} h={300} start={wf(s, 1, 'some')} color={AMB} />
    <Label x={1060} y={480} start={wf(s, 1, 'some')} size={60} weight={900} color={AMB}>match</Label>
    <Label x={1060} y={580} w={720} start={wf(s, 1, 'count')} size={52}>count the amounts</Label>
    <SignOff start={at(s, 2, 0.1)} text="See you next time!" />
  </>
);

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-table': Sol1Table,
  'sol1-fill': Sol1Fill,
  'sol1-count': Sol1Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the stamps fanned on an envelope with "? ¢". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Any', <span key="u" style={{ color: RED }}>Doubles?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 600 }}>
      <div style={{ position: 'absolute', left: 20, top: 190, width: 620, height: 380, boxSizing: 'border-box', background: '#fff', border: '8px solid #cfd4e2', borderRadius: 22, boxShadow: '0 10px 28px rgba(30,40,80,0.16)' }} />
      <div style={{ position: 'absolute', left: 220, top: 350, fontSize: 130, fontWeight: 900, color: VIO }}>? ¢</div>
      {[[5, 40, 20, -14], [5, 150, 0, -6], [5, 260, 10, 4], [5, 370, 0, 10], [8, 100, 110, -8], [8, 250, 100, 3], [8, 400, 95, 12]].map(([v, x, y, r], i) => (
        <Stamp key={i} x={x} y={y} v={v} sc={1} rot={r} start={-99} />
      ))}
    </div>
  </ThumbFrame>
);

export type { Scene };
