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

export const SLUG = '2026-12-24-edge-tiles-floor-sum';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const RED = C.red;
const MET = '#8a91a0';
const EDGE = (a: number) => `rgba(12, 194, 129, ${a})`;
const INS = (a: number) => `rgba(123, 97, 255, ${a})`;

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/\s+/).map((w) => w.replace(/[^a-z0-9'-]/g, '')).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (from words.json); `skip` = word offset inside the phrase, `nth` = which occurrence. */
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const X_ = vc('x');
const Y_ = vc('y');
const EDGE_T = T`\textcolor{#0cc281}{\text{edge}}`;
const INS_T = T`\textcolor{#7b61ff}{\text{inside}}`;

// ---------- building blocks ----------
const Eq: React.FC<{ x: number; y: number; start: number; end?: number; tex: string; size?: number; color?: string; center?: boolean }> = ({
  x, y, start, end = INF, tex, size = 56, color = C.ink, center = false,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', transform: `translate(${center ? '-50%' : '0'}, ${(1 - ease(f, start, 12)) * 16}px)`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a number shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number; box?: string; fly?: Record<number, number> }> = ({
  x, y, parts, size = 56, center = false, color = C.ink, lastColor, end = INF, box, fly = {},
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  const done = ease(f, parts[parts.length - 1][1] + 8, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7),
      padding: box ? '6px 26px' : 0, borderWidth: box ? 6 : 0, borderStyle: 'solid', borderColor: box && done > 0.05 ? box : 'transparent', borderRadius: 24, background: box ? `rgba(33,196,93,${0.1 * done})` : 'none' }}>
      {parts.map(([t, s], i) => {
        const fl = fly[i] ?? 0;
        const p = ease(f, s, fl ? 18 : 10);
        return (
          <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - p) * (fl || 14)}px)`, fontWeight: 800, color: C.ink }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
          </span>
        );
      })}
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: Math.max(48, size), fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

const V: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: VIO, fontStyle: 'italic', fontWeight: 900 }}>{children}</span>;

// ---------- tile grids ----------
type GridP = {
  x: number; y: number; cols: number; rows: number; t: number; g?: number; start?: number; end?: number;
  breakCol?: number; breakRow?: number; edgeA?: number; inA?: number; ringP?: number; inP?: number; lift?: number;
  ghostAt?: number; extra?: [number, number, number][]; rot?: number; labels?: boolean; opacity?: number; wavy?: boolean;
};
const gdims = (cols: number, rows: number, t: number, g = 2, bc?: number, br?: number) => {
  const B = t * 0.4;
  return { W: cols * t + (cols - 1) * g + (bc !== undefined ? B : 0), H: rows * t + (rows - 1) * g + (br !== undefined ? B : 0), B };
};
/** A tile floor: edge ring mint, inside purple. Optional wavy breaks ("any size"), ring lift, ghost end tiles, extra ghost cells. */
const Grid: React.FC<GridP> = ({
  x, y, cols, rows, t, g = 2, start = 0, end = INF, breakCol, breakRow, edgeA = 0.7, inA = 0.35, ringP, inP, lift = 0,
  ghostAt, extra = [], rot = 0, labels = false, opacity = 1, wavy = true,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const { W, H, B } = gdims(cols, rows, t, g, breakCol, breakRow);
  const px = (c: number) => c * (t + g) + (breakCol !== undefined && c >= breakCol ? B : 0);
  const py = (r: number) => r * (t + g) + (breakRow !== undefined && r >= breakRow ? B : 0);
  const pulse = (s?: number) => (s === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - s) / 26))));
  const rp = pulse(ringP), ip = pulse(inP);
  const ge = ghostAt === undefined ? 0 : ease(f, ghostAt, 10);
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7)) * opacity;
  const rad = Math.max(3, t * 0.12);
  const wave = (len: number, vertical: boolean, mid: number) => {
    const pts: string[] = [];
    for (let s = -8; s <= len + 8; s += 6) pts.push(`${vertical ? mid + 5 * Math.sin(s / 9) : s},${vertical ? s : mid + 5 * Math.sin(s / 9)}`);
    return 'M' + pts.join(' L');
  };
  const cells: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const edge = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
      const endTile = edge && r > 0 && r < rows - 1;
      const gh = endTile ? ge : 0;
      const ox = edge ? (c === 0 ? -1 : c === cols - 1 ? 1 : 0) * 20 * lift : 0;
      const oy = edge ? (r === 0 ? -1 : r === rows - 1 ? 1 : 0) * 20 * lift : 0;
      const sc = 1 + 0.07 * (edge ? rp : ip);
      cells.push(
        <div key={`${r}-${c}`} style={{ position: 'absolute', left: px(c), top: py(r), width: t, height: t, borderRadius: rad, boxSizing: 'border-box',
          background: edge ? EDGE(edgeA + 0.3 * rp) : INS(inA + 0.35 * ip), opacity: (edge ? 1 - 0.7 * lift : 1) * (1 - gh), transform: `translate(${ox}px, ${oy}px) scale(${sc})` }} />,
      );
      if (gh > 0) cells.push(<div key={`g${r}-${c}`} style={{ position: 'absolute', left: px(c), top: py(r), width: t, height: t, borderRadius: rad, boxSizing: 'border-box', border: `${Math.max(2, t * 0.07)}px dashed #aab0bf`, opacity: gh }} />);
    }
  }
  const ex = extra.map(([c, r, s], i) => (
    <div key={`e${i}`} style={{ position: 'absolute', left: c * (t + g), top: r * (t + g), width: t, height: t, borderRadius: rad, boxSizing: 'border-box', border: `${Math.max(2, t * 0.07)}px dashed #aab0bf`, opacity: ease(f, s, 12) }} />
  ));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: W, height: H, opacity: o, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%' }}>
      {cells}
      {ex}
      {wavy && breakCol !== undefined && (
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d={wave(H, true, px(breakCol) - (B + g) / 2)} fill="none" stroke={MET} strokeWidth={Math.max(3, t * 0.07)} strokeLinecap="round" />
        </svg>
      )}
      {wavy && breakRow !== undefined && (
        <svg width={W} height={H} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
          <path d={wave(W, false, py(breakRow) - (B + g) / 2)} fill="none" stroke={MET} strokeWidth={Math.max(3, t * 0.07)} strokeLinecap="round" />
        </svg>
      )}
      {labels && (
        <>
          <div style={{ position: 'absolute', left: W / 2, top: -72, transform: 'translateX(-50%)', whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: C.ink }}>?</div>
          <div style={{ position: 'absolute', right: W + 18, top: H / 2 - 34, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900, color: C.ink }}>?</div>
        </>
      )}
    </div>
  );
};
/** The pre-pause "generic floor": any size, wavy breaks, never real dimensions. */
const Generic: React.FC<Omit<GridP, 'cols' | 'rows' | 'breakCol' | 'breakRow'>> = (p) => <Grid {...p} cols={7} rows={5} breakCol={4} breakRow={3} />;

// ---------- question card and choices ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const card: React.CSSProperties = { position: 'absolute', boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 };
const QCard: React.FC<{ x?: number; y?: number; w: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: x, top: y, width: w, ...fadeUp(f, 0, 8) }}>
      A rectangular floor is covered with {mk(m1, '1-foot square tiles')}. The number of tiles {mk(m2, 'along the edge equals the number of tiles not along the edge')}. What is the {mk(m3, 'sum of all possible numbers of tiles')} on the floor?
    </div>
  );
};
const CHOICES = ['48', '60', '96', '108', '120'];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size = 48, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: size, fontWeight: 800, whiteSpace: 'nowrap', boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 12 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const pillAt = wf(scene, 0, 'tied');
  return (
    <>
      <Generic x={360} y={270} t={90} g={3} labels ringP={wf(scene, 0, 'edge')} inP={wf(scene, 0, 'middle')} />
      <div style={{ position: 'absolute', left: 1190, top: 440, opacity: ease(f, pillAt, 10), transform: `scale(${0.9 + 0.1 * ease(f, pillAt, 12)})`, background: C.card, border: `5px solid ${C.line}`, borderRadius: 999, padding: '6px 36px', fontSize: 72, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 6px 24px rgba(30,40,80,0.08)' }}>
        <span style={{ color: GRN }}>Edge</span> = <span style={{ color: VIO }}>Middle</span>?
      </div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const t = 90 - 36 * k;
  const pulses = ['forty-eight', 'sixty', 'ninety-six', 'one hundred eight', 'one hundred twenty'].map((p) => wf(scene, 4, p));
  return (
    <>
      <Generic x={360 - 260 * k} y={270 + 20 * k} t={t} g={3} labels ringP={wf(scene, 2, 'along')} inP={wf(scene, 2, 'not along')} />
      <QCard x={580} y={150} w={1300} m1={wf(scene, 1, 'one-foot')} m2={wf(scene, 2, 'along')} m3={wf(scene, 3, 'sum')} />
      <ChoiceRow x={580} y={650} pulses={pulses} start={8} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const icon = (xx: number, s: number) => (
    <div style={{ position: 'absolute', left: xx, top: 4, width: 96, height: 72, border: `5px dashed ${MET}`, borderRadius: 14, opacity: ease(f, s, 10) }} />
  );
  const l2 = at(scene, 1);
  return (
    <>
      <QCard w={1800} />
      <ChoiceRow x={60} y={470} />
      <Chip x={420} y={600} start={wf(scene, 0, 'edge tiles')} color={GRN} size={56}>edge tiles</Chip>
      <Label x={800} y={604} start={wf(scene, 0, 'tie')} size={64} weight={900}>=</Label>
      <Chip x={900} y={600} start={wf(scene, 0, 'inside tiles')} color={VIO} size={56}>inside tiles</Chip>
      <Label x={160} y={740} start={l2} size={52}>find every such floor</Label>
      <div style={{ position: 'absolute', left: 760, top: 736, width: 300, height: 80 }}>
        {icon(0, wf(scene, 1, 'add'))}
        <Label x={118} y={0} start={wf(scene, 1, 'add')} size={56} weight={900}>+</Label>
        {icon(180, wf(scene, 1, 'add', 0, 4))}
        <Label x={298} y={0} start={wf(scene, 1, 'add', 0, 8)} size={56} weight={900}>+ …</Label>
      </div>
      <Label x={1200} y={740} start={wf(scene, 1, 'total')} size={52}>→ add their totals</Label>
    </>
  );
};

const PauseQ: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1300} />
    <ChoiceRow x={60} y={560} />
    <Generic x={1030} y={540} t={42} g={2} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- the "short side" table (shared by both solution-1 scenes) ----------
const TX = 1330;
const RY = (k: number) => 250 + k * 84;
const TableHead: React.FC<{ start: number }> = ({ start }) => {
  const f = useCurrentFrame();
  return (
    <>
      <Label x={TX} y={150} start={start} size={48} color={C.muted}>short side</Label>
      <Label x={TX + 300} y={150} start={start} size={48} color={C.muted}>works?</Label>
      {f >= start && <div style={{ position: 'absolute', left: TX, top: 222, width: 520, height: 5, background: C.line, borderRadius: 3 }} />}
    </>
  );
};
const Row: React.FC<{ k: number; l: string; r: string; col: string; s: number; e?: number }> = ({ k, l, r, col, s, e }) => (
  <>
    <Label x={TX} y={RY(k)} start={s} end={e} size={56} weight={900}>{l}</Label>
    <Label x={TX + 300} y={RY(k) + 2} start={s} end={e} size={52} color={col}>{r}</Label>
  </>
);

// ---------- solution 1: inside ----------
const Inside: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const peel = wf(scene, 0, 'peel');
  const lift = ease(f, peel, 20);
  const two = wf(scene, 0, 'two');
  const l2 = at(scene, 1);
  const l3 = at(scene, 2);
  const GX = 300, GY = 300, T6 = 62;
  const iw = 7 * T6 - 2, ih = 3 * T6 - 2;
  const br = (cx0: number, cy0: number, w: number, h: number, kind: 'top' | 'left') =>
    f < l3 ? (
      <div style={{ position: 'absolute', left: cx0, top: cy0, width: w, height: h, boxSizing: 'border-box', opacity: ease(f, two, 10) * (1 - ease(f, l3 - 7, 7)),
        border: `6px solid ${VIO}`, borderBottom: kind === 'top' ? 'none' : `6px solid ${VIO}`, borderRight: kind === 'left' ? 'none' : `6px solid ${VIO}`, borderRadius: 6 }} />
    ) : null;
  const one = wf(scene, 2, 'one');
  const twoW = wf(scene, 2, 'two');
  const none = wf(scene, 2, 'no inside');
  return (
    <>
      <Grid x={GX} y={GY} cols={9} rows={5} t={60} g={2} lift={lift} inP={wf(scene, 1, 'inside')} end={l3} />
      {br(GX + T6, GY - 36, iw, 20, 'top')}
      <Label x={GX + T6 + iw / 2} y={GY - 100} center start={two} end={l3} color={VIO} size={56} weight={900}>− 2</Label>
      {br(GX - 36, GY + T6, 20, ih, 'left')}
      <Label x={GX - 150} y={GY + T6 + ih / 2 - 34} start={two} end={l3} color={VIO} size={56} weight={900}>− 2</Label>
      <Label x={1010} y={400} start={wf(scene, 0, 'two', 0, 4)} end={l2} size={56}>2 shorter each way</Label>
      <EqSplit x={960} y={700} center end={l3} parts={[
        [`${EDGE_T} = ${INS_T}`, wf(scene, 1, 'tie')],
        [T`\ \Rightarrow\ \ ${INS_T} =`, wf(scene, 1, 'inside')],
        [T`\dfrac{1}{2}\text{ of the floor}`, wf(scene, 1, 'half')],
      ]} />
      {/* L3: 1 or 2 wide */}
      <Label x={200} y={240} start={one} size={56} weight={900}>1 wide</Label>
      <Grid x={200} y={320} cols={11} rows={1} t={64} breakCol={6} start={one} />
      <Label x={200} y={480} start={twoW} size={56} weight={900}>2 wide</Label>
      <Grid x={200} y={560} cols={11} rows={2} t={64} breakCol={6} start={twoW} />
      <Chip x={580} y={720} center start={none} color={VIO} soft size={56}>inside = 0</Chip>
      <TableHead start={l3} />
      <Row k={0} l="1" r="✗" col={RED} s={none} />
      <Row k={1} l="2" r="✗" col={RED} s={none + 6} />
    </>
  );
};

// ---------- solution 1: widths ----------
const Widths: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L = (i: number) => at(scene, i);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const FX = 80, FY = 220, TL = 44;
  const bar = (yy: number, ww: number, s: number, label: string, col: string, solid: boolean, end = INF) => (
    <>
      <Label x={FX} y={yy} start={s} end={end} size={48} color={col}>{label}</Label>
      {f >= s && f < end && <div style={{ position: 'absolute', left: FX + 170, top: yy + 8, width: ww * ease(f, s, 14), height: 40, borderRadius: 10, boxSizing: 'border-box', background: solid ? col : 'rgba(123,97,255,0.10)', border: solid ? 'none' : `5px dashed ${col}`, opacity: 1 - ease(f, end - 7, 7) }} />}
    </>
  );
  const wide = (s: number, e: number, n: string) => <Label x={FX} y={140} start={s} end={e} size={52} weight={900}>{n}</Label>;
  const grow = w(8, 'longer');
  const extra: [number, number, number][] = [0, 1, 2, 3, 4, 5, 6].flatMap((i): [number, number, number][] => [[i, 7, grow], [7, i, grow + 24]]).concat([[7, 7, grow + 24]]);
  return (
    <>
      <TableHead start={0} />
      <Row k={0} l="1" r="✗" col={RED} s={0} />
      <Row k={1} l="2" r="✗" col={RED} s={0} />
      <Row k={2} l="3" r="✗" col={RED} s={w(0, 'far')} />
      <Row k={3} l="4" r="✗" col={RED} s={w(1, 'misses')} />
      <Row k={4} l="5" r="?" col={MET} s={w(2, 'five')} e={w(4, 'sixty')} />
      <Row k={4} l="5" r="✓ 60" col={OK} s={w(4, 'sixty')} />
      <Row k={5} l="6" r="?" col={MET} s={w(5, 'six')} e={w(6, 'forty-eight')} />
      <Row k={5} l="6" r="✓ 48" col={OK} s={w(6, 'forty-eight')} />
      <Row k={6} l="7" r="✗" col={RED} s={w(7, 'already wins')} e={L(8)} />
      <Row k={6} l="7 and up" r="✗" col={RED} s={L(8)} />

      {/* L1: 3 wide */}
      {wide(w(0, 'three', 0, 0, 1), L(1), '3 wide')}
      <Grid x={FX} y={FY} cols={10} rows={3} t={TL} breakCol={5} start={w(0, 'three', 0, 0, 1)} end={L(1)} />
      {bar(430, 380, w(0, 'far'), 'half', VIO, false, L(1))}
      {bar(500, 380 * 8 / 15, w(0, 'inside'), 'inside', VIO, true, L(1))}
      <Chip x={720} y={455} start={w(0, 'half', 0, 14)} end={L(1)} color={RED} soft>too small</Chip>
      {/* L2: 4 wide */}
      {wide(w(1, 'four'), L(2), '4 wide')}
      <Grid x={FX} y={FY} cols={10} rows={4} t={TL} breakCol={5} start={L(1)} end={L(2)} ghostAt={w(1, 'each two tiles')} />
      <EqSplit x={FX} y={450} end={L(2)} parts={[[T`${INS_T} = \text{half}\,-\,{}`, w(1, 'misses')], [T`4`, w(1, 'by four')]]} />
      <Chip x={720} y={455} start={w(1, 'always')} end={L(2)} color={RED} soft>never</Chip>
      {/* L3: 5 wide */}
      {wide(w(2, 'five'), L(5), '5 wide')}
      <Grid x={FX} y={FY} cols={10} rows={5} t={TL} breakCol={5} start={L(2)} end={w(4, 'twelve', 0, 10)} ghostAt={w(2, 'each two tiles')} />
      <Chip x={680} y={300} start={w(2, 'six')} end={L(3)} color={RED} size={56}>6 lost</Chip>
      {/* L4: algebra of rows */}
      <EqSplit x={FX} y={465} end={L(4)} parts={[[T`\text{half the floor} =`, w(3, 'half the floor')], [T`2\dfrac{1}{2}\text{ full rows}`, w(3, 'two and')]]} />
      <EqSplit x={FX} y={650} end={L(4)} parts={[[T`3\text{ full rows} - 6 =`, w(3, 'three short')], [T`2\dfrac{1}{2}\text{ full rows}`, w(3, 'match')]]} />
      <EqSplit x={660} y={290} end={L(4)} parts={[[T`\Rightarrow\ \dfrac{1}{2}\text{ row} =`, w(3, 'when half')], [T`6`, w(3, 'six')]]} />
      {/* L5: 5 x 12 real */}
      <Grid x={FX} y={FY} cols={12} rows={5} t={TL} start={w(4, 'twelve', 0, -4)} end={L(5)} ringP={w(4, 'thirty')} inP={w(4, 'thirty', 0, 0, 1)} />
      <EqSplit x={FX} y={470} end={L(5)} parts={[[T`1\text{ row} =`, w(4, 'a row')], [T`12`, w(4, 'twelve')]]} />
      <EqSplit x={FX} y={570} end={L(5)} parts={[[T`5 \times 12 =`, w(4, 'five by twelve')], [T`60`, w(4, 'sixty')]]} />
      <EqSplit x={FX} y={670} end={L(5)} parts={[[T`${EDGE_T}\ ${gc(30)} =`, w(4, 'thirty')], [T`${INS_T}\ ${vc(30)}`, w(4, 'thirty', 0, 0, 1)]]} />
      {/* L6: 6 wide */}
      {wide(w(5, 'six'), L(7), '6 wide')}
      <Grid x={FX} y={FY} cols={10} rows={6} t={TL} breakCol={5} start={L(5)} end={w(6, 'eight', 0, 10)} ghostAt={w(5, 'lose')} />
      <Chip x={680} y={300} start={w(5, 'eight')} end={L(6)} color={RED} size={56}>8 lost</Chip>
      <EqSplit x={FX} y={530} end={L(6)} parts={[[T`\text{half the floor} =`, w(5, 'half the floor')], [T`3\text{ full rows}`, w(5, 'three full')]]} />
      <EqSplit x={FX} y={640} end={L(6)} parts={[[T`4\text{ full rows} - 8 =`, w(5, 'three full')], [T`3\text{ full rows}`, w(5, 'three full', 0, 10)]]} />
      {/* L7: 6 x 8 real */}
      <Grid x={FX} y={FY} cols={8} rows={6} t={TL} start={w(6, 'eight', 0, -4)} end={L(7)} ringP={w(6, 'twenty-four')} inP={w(6, 'twenty-four', 0, 0, 1)} />
      <EqSplit x={FX} y={520} end={L(7)} parts={[[T`1\text{ row} =`, w(6, 'one row')], [T`8`, w(6, 'eight')]]} />
      <EqSplit x={FX} y={620} end={L(7)} parts={[[T`6 \times 8 =`, w(6, 'six by eight')], [T`48`, w(6, 'forty-eight')]]} />
      <EqSplit x={FX} y={720} end={L(7)} parts={[[T`${EDGE_T}\ ${gc(24)} =`, w(6, 'twenty-four')], [T`${INS_T}\ ${vc(24)}`, w(6, 'twenty-four', 0, 0, 1)]]} />
      {/* L8: 7 x 7 */}
      {wide(w(7, 'seven'), INF, '7 wide')}
      <Grid x={FX} y={FY} cols={7} rows={7} t={TL} start={L(7)} extra={extra} />
      <Chip x={560} y={240} start={w(7, 'twenty-five')} color={VIO} size={52}>inside 25</Chip>
      <Chip x={560} y={340} start={w(7, 'twenty-four')} color={GRN} size={52}>edge 24</Chip>
      <Chip x={560} y={450} start={w(7, 'already')} color={VIO} soft size={52}>inside wins</Chip>
      {f >= w(7, 'already') && <div style={{ position: 'absolute', left: 570, top: 562, width: 100 + 300 * ease(f, grow, 70), height: 28, borderRadius: 14, background: INS(0.8), opacity: ease(f, w(7, 'already'), 10) }} />}
    </>
  );
};

// ---------- solution 1: answer ----------
const Slot: React.FC<{ children?: React.ReactNode; dim?: boolean }> = ({ children, dim }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 190, height: 116, boxSizing: 'border-box', borderRadius: 20, border: dim ? `5px dashed ${MET}` : `5px solid ${OK}` }}>{children}</span>
);
const Answer1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const beat = wf(scene, 1, 'one hundred eight');
  const D = wf(scene, 1, 'choice');
  const add = wf(scene, 0, 'add');
  return (
    <>
      <ChoiceRow x={60} y={150} greenAt={D} />
      <Grid x={450} y={290} cols={12} rows={5} t={30} g={2} start={wf(scene, 0, 'two floors')} />
      <Grid x={1010} y={290} cols={8} rows={6} t={30} g={2} start={wf(scene, 0, 'two floors', 0, 8)} />
      <Label x={641} y={500} center start={wf(scene, 0, 'sixty')} size={72} weight={900}>60</Label>
      <Label x={1137} y={500} center start={wf(scene, 0, 'forty-eight')} size={72} weight={900}>48</Label>
      <div style={{ position: 'absolute', left: 0, width: 1920, top: 640, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 24, opacity: ease(f, add, 10) }}>
        <Tex tex={T`60 + 48 =`} size={80} color={C.ink} />
        <Slot dim={f < beat}>{f >= beat ? <span style={{ transform: `scale(${pop(f, beat)})` }}><Tex tex="108" size={80} color={OK} /></span> : null}</Slot>
      </div>
      <Confetti x={1560} y={470} start={D} seed={7} />
      <Chime start={lineEnd(scene, 1)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L = (i: number) => at(scene, i);
  const RX = 580;
  const card = (xx: number, yy: number, ww: number, hh: number, s: number, e: number, col: string, children: React.ReactNode) => {
    if (f < s || f >= e) return null;
    return (
      <div style={{ position: 'absolute', left: xx, top: yy, width: ww, height: hh, boxSizing: 'border-box', background: '#fff', border: `5px solid ${col}`, borderRadius: 26, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, s, 10) * (1 - ease(f, e - 7, 7)) }}>
        {children}
      </div>
    );
  };
  const arrow = (xx: number, yy: number, s: number, e: number) => (f >= s && f < e ? <Label x={xx} y={yy} start={s} end={e} size={48} color={GRN} weight={900}>↓</Label> : null);
  return (
    <>
      <Generic x={200} y={230} t={36} g={2} start={0} inA={0.35} />
      <Label x={339} y={150} center start={w(0, 'x')} size={56} weight={900} color={VIO}><i>x</i></Label>
      <Label x={500} y={290} start={w(0, 'y')} size={56} weight={900} color={VIO}><i>y</i></Label>
      <Label x={339} y={450} center start={w(1, 'x')} size={52} weight={900} color={VIO}><i>x</i> − 2</Label>
      <Label x={48} y={280} start={w(1, 'y')} size={52} weight={900} color={VIO}><i>y</i> − 2</Label>
      <EqSplit x={RX} y={170} parts={[[T`${X_}${Y_} =`, w(1, 'floor')], [T`2(${X_} - 2)(${Y_} - 2)`, w(1, 'twice')]]} end={L(5)} />
      <EqSplit x={RX} y={270} parts={[[T`${X_}${Y_}`, w(2, 'x')], [T`{} - 4${X_}`, w(2, 'minus')], [T`{} - 4${Y_}`, w(2, 'minus', 0, 0, 1)], [T`{} + 8`, w(2, 'plus')], [T`= 0`, w(2, 'equals')]]} end={L(5)} />
      <EqSplit x={RX} y={370} fly={{ 1: 70, 3: 70 }} parts={[[T`${X_}${Y_} - 4${X_} - 4${Y_} + 8`, w(3, 'add')], [T`\textcolor{#f59f0a}{+ 8}`, w(3, 'eight')], [T`= 0`, w(3, 'both')], [T`\textcolor{#f59f0a}{+ 8}`, w(3, 'sides')]]} end={L(5)} />
      <EqSplit x={RX} y={470} size={64} box={OK} parts={[[T`(${X_} - 4)`, w(4, 'x')], [T`(${Y_} - 4)`, w(4, 'y')], [T`= 8`, w(4, 'equals')]]} />
      {/* L6 factor cards */}
      {card(100, 600, 800, 230, L(5), L(6), GRN, null)}
      {card(1010, 600, 800, 230, L(5), L(6), GRN, null)}
      <EqSplit x={160} y={608} end={L(6)} parts={[[T`1 \times 8`, w(5, 'one times')]]} />
      <EqSplit x={1070} y={608} end={L(6)} parts={[[T`2 \times 4`, w(5, 'two times')]]} />
      {arrow(176, 676, w(5, 'makes'), L(6))}
      {arrow(300, 676, w(5, 'makes', 0, 6), L(6))}
      {arrow(1086, 676, w(5, 'makes', 0, 6, 1), L(6))}
      {arrow(1210, 676, w(5, 'makes', 0, 12, 1), L(6))}
      <Label x={400} y={674} start={w(5, 'makes')} end={L(6)} size={48} color={GRN}>+ 4 to each</Label>
      <Label x={1310} y={674} start={w(5, 'makes', 0, 0, 1)} end={L(6)} size={48} color={GRN}>+ 4 to each</Label>
      <EqSplit x={160} y={732} end={L(6)} parts={[[T`5 \text{ by } 12`, w(5, 'five')]]} />
      <EqSplit x={1070} y={732} end={L(6)} parts={[[T`6 \text{ by } 8`, w(5, 'six')]]} />
      <Chip x={1350} y={470} start={w(5, 'same')} color={GRN} soft>same two floors</Chip>
      {/* L7 negative pair */}
      {card(100, 610, 1560, 215, L(6), L(8), '#aab0bf', null)}
      <EqSplit x={400} y={630} end={L(8)} color={MET} parts={[[T`\Rightarrow\ ${X_} - 4`, w(6, 'minus four')], [T`\ge -1`, w(6, 'minus one')]]} />
      <Chip x={140} y={622} start={w(6, 'at least')} end={L(8)} color={VIO} soft size={52}><i>x</i> ≥ 3</Chip>
      <EqSplit x={150} y={715} end={L(8)} color={MET} parts={[[T`(-1) \times (-8)`, w(7, 'minus one')], [T`\to\ y =`, w(7, 'side')], [T`-4`, w(7, 'of minus four', 2)]]} />
      <Label x={1030} y={715} start={w(7, 'of minus four', 2, 6)} end={L(8)} size={64} color={RED} weight={900}>✗</Label>
      {/* L9 */}
      <Chip x={960} y={640} center start={L(8)} color={VIO} soft size={52}>a counting rule becomes a product → shift and factor</Chip>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = [0, 1, 2, 3].map((i) => at(scene, i));
  const L5 = at(scene, 4);
  const TW = 900, TH = 300;
  const pos = [[50, 125], [970, 125], [50, 435], [970, 435]];
  const vis = (k: number) => {
    const s = S[k];
    if (f < s) return 0;
    const next = f >= L5 ? (k >= 2 ? 1 : 0.4) : k < 3 ? (f >= S[k + 1] ? 0.4 : 1) : 1;
    return ease(f, s, 10) * next;
  };
  const head = (k: number, l: string, v: string) => (
    <div style={{ position: 'absolute', left: 30, top: 6, fontSize: 60, fontWeight: 900, color: RED }}>{l}<span style={{ color: C.ink }}>  {v}</span></div>
  );
  const frame = (k: number, children: React.ReactNode) => (
    <div key={k} style={{ position: 'absolute', left: pos[k][0], top: pos[k][1], width: TW, height: TH, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: vis(k) }}>
      {children}
    </div>
  );
  const slot = (xx: number, yy: number, ww: number, hh: number, txt: string, s: number) => (
    <div style={{ position: 'absolute', left: xx, top: yy, width: ww, height: hh, boxSizing: 'border-box', border: `5px dashed ${RED}`, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 800, color: RED, opacity: ease(f, s, 10) * 0.9 }}>{txt}</div>
  );
  const missed = (xx: number, yy: number, cols: number, rows: number, t: number, txt: string, s: number) => {
    const d = gdims(cols, rows, t);
    return (
      <>
        <Grid x={xx} y={yy} cols={cols} rows={rows} t={t} start={s} opacity={0.4} />
        {f >= s && (
          <svg width={d.W} height={d.H} style={{ position: 'absolute', left: xx, top: yy, opacity: ease(f, s, 10) }}>
            <path d={`M0 0 L${d.W} ${d.H} M${d.W} 0 L0 ${d.H}`} stroke={RED} strokeWidth={9} strokeLinecap="round" />
          </svg>
        )}
        <Label x={xx + d.W + 20} y={yy + d.H / 2 - 30} start={s} size={48} color={RED}>{txt}</Label>
      </>
    );
  };
  const small = (xx: number, yy: number, s: number, txt: string, col = C.ink) => <Label x={xx} y={yy} start={s} size={48} color={col}>{txt}</Label>;
  const sp = ease(f, L5 + 4, 40); // spin back
  const t20 = 20, t16 = 14;
  const d68 = gdims(8, 6, t20), d512 = gdims(12, 5, t20), d68s = gdims(8, 6, t16), d512s = gdims(12, 5, t16);
  const mergeFade = 1 - ease(f, L5 + 46, 14);
  // the rotated copy: its centre travels from beside the original back onto it while it turns upright
  const spin = (d: { W: number; H: number }, cx0: number, cy0: number) => {
    const ocx = 30 + d.W / 2, ocy = 92 + d.H / 2;
    return { x: cx0 + (ocx - cx0) * sp - d.W / 2, y: cy0 + (ocy - cy0) * sp - d.H / 2, rot: 90 * (1 - sp) };
  };
  const sc = spin(d68s, 300, 92 + d68s.W / 2), se = spin(d512s, 330, 92 + d512s.W / 2);
  return (
    <>
      {frame(0, (
        <>
          {head(0, 'A', '48')}
          <Grid x={30} y={86} cols={8} rows={6} t={t20} start={w(0, 'six')} />
          {small(30, 86 + d68.H + 8, w(0, 'six'), '6 × 8')}
          {slot(360, 86, d512.W, d512.H, '5 × 12', w(0, 'five'))}
          {small(360, 86 + d512.H + 8, w(0, 'leaves'), 'missing', RED)}
        </>
      ))}
      {frame(1, (
        <>
          {head(1, 'B', '60')}
          <Grid x={30} y={86} cols={12} rows={5} t={t20} start={w(1, 'five')} />
          {small(30, 86 + d512.H + 8, w(1, 'five'), '5 × 12')}
          {slot(360, 86, d68.W, d68.H, '6 × 8', w(1, 'six'))}
          {small(360, 86 + d68.H + 8, w(1, 'leaves'), 'missing', RED)}
        </>
      ))}
      {frame(2, (
        <>
          {head(2, 'C', '96')}
          <Grid x={30} y={92} cols={8} rows={6} t={t16} start={w(2, 'six')} />
          {small(30, 92 + d68s.H + 8, w(2, 'six'), '6 × 8')}
          <Grid x={sc.x} y={sc.y} cols={8} rows={6} t={t16} rot={sc.rot} start={w(2, 'twice', 0, 10)} opacity={mergeFade} edgeA={0.5} />
          <EqSplit x={440} y={116} end={INF} size={52} parts={[[T`48 + 48 =`, w(2, 'twice')], [T`96`, w(2, 'twice', 0, 6)]]} />
          {missed(360, 212, 12, 5, 12, '5 × 12 missed', w(2, 'missed'))}
        </>
      ))}
      {frame(3, (
        <>
          {head(3, 'E', '120')}
          <Grid x={30} y={92} cols={12} rows={5} t={t16} start={w(3, 'five')} />
          {small(30, 92 + d512s.H + 8, w(3, 'five'), '5 × 12')}
          <Grid x={se.x} y={se.y} cols={12} rows={5} t={t16} rot={se.rot} start={w(3, 'twice')} opacity={mergeFade} edgeA={0.5} />
          <EqSplit x={450} y={116} size={52} parts={[[T`60 + 60 =`, w(3, 'counted')], [T`120`, w(3, 'twice', 0, 6)]]} />
          {missed(400, 196, 8, 6, 12, '6 × 8 missed', w(3, 'missed'))}
        </>
      ))}
      <Chip x={960} y={750} center start={w(4, 'count')} color={GRN} soft size={52}>count it once</Chip>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; y: number; w: number; m2?: number; m3?: number }> = ({ x, y, w, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ ...card, left: x, top: y, width: w, ...fadeUp(f, 0, 8) }}>
      Another rectangular floor is covered with square tiles. This time, there are {mk(m2, 'twice as many edge tiles as inside tiles')}. {mk(m3, 'How many tiles does that floor have?')}
    </div>
  );
};
const Rule: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => (
  <Label x={x} y={y} center start={start} size={56} weight={900}><span style={{ color: GRN }}>edge</span> = 2 × <span style={{ color: VIO }}>inside</span></Label>
);
const Variant: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1100} m2={wf(scene, 1, 'twice')} m3={wf(scene, 2, 'how many')} />
    <Generic x={1300} y={260} t={60} g={2} labels />
    <Rule x={1530} y={620} start={wf(scene, 1, 'twice')} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <VCard x={60} y={150} w={1100} />
    <Generic x={60} y={560} t={44} g={2} />
    <Rule x={720} y={640} start={0} />
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const beat = w(6, 'twenty-four');
  const block = (k: number, txt: string, col: string, s: number) => (
    <div style={{ position: 'absolute', left: 60 + k * 270, top: 150, width: 260, height: 84, borderRadius: 16, background: col, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s, 10) }}>{txt}</div>
  );
  const l5 = w(5, 'check');
  return (
    <>
      {block(1, 'edge', GRN, w(0, 'two insides'))}
      {block(2, 'edge', GRN, w(0, 'two insides', 1))}
      {block(0, 'inside', VIO, w(0, 'add'))}
      <EqSplit x={60} y={252} parts={[[T`\text{floor} =`, w(0, 'whole floor', 1)], [T`3 \times ${INS_T}`, w(0, 'three insides')]]} />
      <EqSplit x={60} y={338} parts={[[T`${X_}${Y_} =`, w(1, 'x')], [T`3(${X_} - 2)(${Y_} - 2)`, w(1, 'three times')]]} />
      <EqSplit x={60} y={424} parts={[[T`2${X_}${Y_} - 6${X_} - 6${Y_} + 12 = 0`, w(2, 'tidy')]]} />
      <EqSplit x={60} y={510} parts={[[T`${X_}${Y_}`, w(2, 'x')], [T`{} - 3${X_}`, w(2, 'minus')], [T`{} - 3${Y_}`, w(2, 'minus', 0, 0, 1)], [T`{} + 6`, w(2, 'plus')], [T`= 0`, w(2, 'equals')]]} />
      <EqSplit x={60} y={596} size={52} fly={{ 1: 70, 3: 70 }} parts={[[T`${X_}${Y_} - 3${X_} - 3${Y_} + 6`, w(3, 'add')], [T`\textcolor{#f59f0a}{{} + 3}`, w(3, 'three')], [T`= 0`, w(3, 'both')], [T`\textcolor{#f59f0a}{{} + 3}`, w(3, 'sides')]]} />
      <EqSplit x={60} y={692} size={64} box={OK} parts={[[T`(${X_} - 3)`, w(3, 'x')], [T`(${Y_} - 3)`, w(3, 'y')], [T`= 3`, w(3, 'equals')]]} />

      <Chip x={1060} y={160} start={w(4, 'one times three')} color={VIO} soft size={56}>1 × 3</Chip>
      <Label x={1300} y={170} start={w(4, 'add')} size={56} color={GRN} weight={900}>→</Label>
      <Label x={1390} y={168} start={w(4, 'four by six')} size={60} weight={900}>4 by 6</Label>
      <Label x={1060} y={270} start={w(4, 'no side')} end={l5} size={48} color={MET}>each side at least 3,</Label>
      <Label x={1060} y={335} start={w(4, 'no side')} end={l5} size={48} color={MET}>so no negative pairs</Label>

      <Grid x={1180} y={330} cols={6} rows={4} t={66} g={3} start={l5} inP={w(5, 'eight tiles')} ringP={w(5, 'sixteen')} />
      <Chip x={1060} y={622} start={w(5, 'eight tiles')} color={VIO} size={52}>inside 8</Chip>
      <Chip x={1420} y={622} start={w(5, 'sixteen')} color={GRN} size={52}>edge 16</Chip>
      {f >= w(5, 'together') && (
        <div style={{ position: 'absolute', left: 1140, top: 718, display: 'flex', alignItems: 'center', gap: 24, opacity: ease(f, w(5, 'together'), 10) }}>
          <Tex tex={T`8 + 16 =`} size={72} color={C.ink} />
          <Slot dim={f < beat}>{f >= beat ? <span style={{ transform: `scale(${pop(f, beat)})` }}><Tex tex="24" size={80} color={OK} /></span> : null}</Slot>
        </div>
      )}
      <Confetti x={1620} y={790} start={beat} seed={11} />
      <Chime start={lineEnd(scene, 6)} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const steps = [['tile rule → product', 'turn'], ['shift each side', 'shift'], ['list factor pairs', 'list']] as const;
  return (
    <>
      {steps.map(([txt, key], k) => {
        const s = wf(scene, 0, key);
        return (
          <div key={k} style={{ position: 'absolute', left: 70 + k * 620, top: 250, width: 540, boxSizing: 'border-box', textAlign: 'center', background: C.card, border: `5px solid ${[GRN, VIO, GRN][k]}`, borderRadius: 28, padding: '22px 12px', fontSize: 52, fontWeight: 900, opacity: ease(f, s, 10) * (1 - ease(f, L2 - 7, 7)), transform: `scale(${pop(f, s)})` }}>
            {txt}
          </div>
        );
      })}
      <EqSplit x={960} y={470} center size={64} end={L2} parts={[[T`(${X_} - 4)(${Y_} - 4) = 8`, wf(scene, 0, 'turn')]]} box={OK} />
      <SignOff start={at(scene, 1, 0.1)} text="Happy tiling!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: PauseQ,
  'sol1-inside': Inside,
  'sol1-widths': Widths,
  'sol1-answer': Answer1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the generic floor ("?" sides, wavy breaks). No answer, no dimensions, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={[<span key="a">Perfect</span>, <span key="b" style={{ color: RED }}>Tie?</span>]}>
    <div style={{ position: 'relative', width: 700, height: 560 }}>
      <Generic x={40} y={110} t={80} g={4} edgeA={0.9} inA={0.5} labels start={-20} />
    </div>
  </ThumbFrame>
);

export type { Scene };
