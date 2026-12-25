import { Fragment } from 'react';
import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';

export const SLUG = '2026-12-24-doodle-os-before-ds';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const VT = 'rgba(123, 97, 255, 0.16)';
const VT2 = 'rgba(123, 97, 255, 0.38)';
const AMB = C.amber;
const RED = C.red;
const NEU = '#e8eaf1';
const vc = (s: string) => T`\textcolor{#7b61ff}{${s}}`;
const endOf = (s: Scene, i: number) => s.lines[i].from + s.lines[i].frames - 14;

// ---------- building blocks ----------
type Part = [string | React.ReactNode, number];
/** Several parts on one baseline, each fading in at its own frame (a total shows only when said). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 12, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 48, center = false, soft = false, children,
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
  x, y, start, end = INF, size = 48, color = C.ink, weight = 800, center = true, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Badge: React.FC<{ x: number; y: number; value: string; sub: string; start: number }> = ({ x, y, value, sub, start }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const s = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x - 130, top: y - 130, width: 260, height: 260, borderRadius: '50%', background: OK, color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${s})`, boxShadow: '0 16px 40px rgba(33, 196, 93, 0.35)' }}>
      <div style={{ fontSize: value.length > 2 ? 100 : 130, fontWeight: 900, lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1 }}>{sub}</div>
    </div>
  );
};
const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);
const GT = 'rgba(12, 194, 129, 0.16)';
const RT = 'rgba(239, 67, 67, 0.14)';
const HB = ['(A) 15', '(B) 30', '(C) 45', '(D) 60', '(E) 90'];

// ---------- letter tiles: first letter of a pair violet, second red; others neutral ----------
const TW = 130, TH = 150, TF = 100;
type Ring = [string, number, number?];
type Tile = { c: string | [number, string][]; at?: number; ring?: Ring; dim?: number; out?: number };
type Pal = Record<string, 'v' | 'r'>;
const PAL_D: Pal = { O: 'v', D: 'r' };
const PAL_R: Pal = { C: 'v', O: 'r' };
/** A row of tiles. A string is fine for a plain row; '_' is an empty dashed spot. */
const Row: React.FC<{ cx: number; y: number; s?: number; tiles: Tile[]; start?: number; step?: number; end?: number; pal?: Pal }> = ({
  cx, y, s = 1, tiles, start = 0, step = 4, end = INF, pal = PAL_D,
}) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  const w = tiles.length * TW * s + (tiles.length - 1) * 10 * s;
  return (
    <div style={{ position: 'absolute', left: cx - w / 2, top: y, width: w, height: TH * s, display: 'flex', gap: 10 * s, opacity: 1 - ease(f, end - 7, 7) }}>
      {tiles.map((t, i) => {
        const st = t.at ?? start + i * step;
        const c = typeof t.c === 'string' ? t.c : t.c.reduce((a, [fr, ch]) => (f >= fr ? ch : a), '_');
        const empty = c === '_';
        const k = pal[c];
        const col = empty ? '#b5bccd' : k === 'v' ? VIO : k === 'r' ? RED : '#6b7390';
        const bg = empty ? '#fff' : k === 'v' ? VT : k === 'r' ? RT : NEU;
        const r = t.ring;
        const on = !!r && f >= r[1] && (r[2] === undefined || f < r[2]);
        const bw = Math.max(4, 6 * s);
        const o = ease(f, st, 6) * (t.dim !== undefined && f >= t.dim ? 0.3 : 1) * (t.out !== undefined ? 1 - ease(f, t.out, 10) : 1);
        return (
          <div key={i} style={{ width: TW * s, height: TH * s, boxSizing: 'border-box', borderRadius: 22 * s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: TF * s, fontWeight: 900,
            background: bg, color: col, border: `${bw}px ${empty ? 'dashed' : 'solid'} ${on ? r![0] : col}`, boxShadow: on ? `0 0 0 ${bw}px ${r![0]}55` : 'none', opacity: o, transform: `scale(${empty ? 1 : pop(f, st)})` }}>{empty ? '' : c}</div>
        );
      })}
    </div>
  );
};
const tl = (w: string, extra: (i: number) => Partial<Tile> = () => ({})): Tile[] => [...w].map((c, i) => ({ c, ...extra(i) }));

// ---------- question card and the choices ----------
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many arrangements of the letters in the word DOODLE have {m3 >= INF ? <span>both O's to the left of both D's</span> : <Mark on={m3}>both O's to the left of both D's</Mark>}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', ...fadeUp(f, start, 8) }}>
      {HB.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 999, padding: '8px 34px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

/** A bordered number cell. */
const Cell: React.FC<{ x: number; y: number; w: number; h?: number; start: number; end?: number; color?: string; bg?: string; size?: number; dashed?: boolean; dim?: number; children: React.ReactNode }> = ({
  x, y, w, h = 84, start, end = INF, color = VIO, bg = '#fff', size = 52, dashed = false, dim = INF, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', borderRadius: 18, border: `5px ${dashed ? 'dashed' : 'solid'} ${color}`, background: bg, color, fontSize: size, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap',
      opacity: ease(f, start, 6) * (f >= dim ? 0.4 : 1) * (1 - ease(f, end - 7, 7)), transform: `scale(${pop(f, start)})` }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Row cx={700} y={330} s={1.2} tiles={tl('DOODLE')} start={4} step={6} />
    <Chip x={1280} y={385} start={at(scene, 0, 0.6)} color={VIO} size={64}>O's first?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [0, 1, 2, 3, 4].map((k) => at(scene, 3, 0.35 + k * 0.12));
  return (
    <>
      <QCard y={140} w={1800} sz={46} m3={at(scene, 2, 0.4)} />
      <Row cx={760} y={400} s={0.85} tiles={tl('DOODLE')} start={0} />
      <ChoiceRow x={100} y={640} size={56} pulses={pulses} start={at(scene, 3, 0.1)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  const g = (a: number) => at(scene, 0, a);
  return (
    <>
      <QCard w={1800} sz={46} y={140} />
      <ChoiceRow x={60} y={320} size={48} />
      <Row cx={500} y={450} s={1} tiles={tl('DOODLE', (i) => ({
        ring: i === 0 || i === 3 ? [RED, g(0.15), L3] : i === 1 || i === 2 ? [VIO, g(0.45), L3] : [ '#6b7390', g(0.75), L3],
      }))} start={0} />
      <Chip x={100} y={640} start={g(0.2)} end={L3} color={RED} soft size={46}>two D's</Chip>
      <Chip x={380} y={640} start={g(0.5)} end={L3} color={VIO} soft size={46}>two O's</Chip>
      <Chip x={660} y={640} start={g(0.8)} end={L3} color="#6b7390" soft size={46}>one L, one E</Chip>
      <Chip x={1000} y={500} start={at(scene, 1, 0.3)} end={L3} color={VIO} size={56}>O's before D's</Chip>
      <Row cx={1380} y={440} s={0.8} tiles={tl('OLODED')} start={at(scene, 2, 0.15)} step={5} />
      <Chip x={1300} y={570} start={at(scene, 2, 0.5)} color={OK} size={56}>✓ counts</Chip>
      <Chip x={1000} y={720} start={at(scene, 2, 0.75)} color={RED} soft size={52}>✗ DOODLE starts with a D</Chip>
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={44} y={140} />
    <ChoiceRow x={60} y={520} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={600} tick={TICK} />
  </>
);

// ---------- solution 1 ----------
const SolAll: SceneComponent = ({ scene }) => {
  const ring = (a: number, b: number): [string, number, number] => [GRN, a, b];
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const mid = at(scene, 3, 0.5);
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`6 \times 5 \times 4 \times 3 \times 2 \times 1`, at(scene, 1, 0.3)], [T`= 720`, at(scene, 2, 0.3)]]} />
      <Row cx={560} y={320} s={0.8} tiles={tl('DOODLE', (i) => ({
        ring: i === 0 || i === 3 ? ring(L3 + 20, mid) : i === 1 || i === 2 ? ring(mid + 6, L4) : undefined,
      }))} start={0} step={4} />
      <Chip x={1100} y={340} start={L3 + 24} end={mid} color={RED} soft size={52}>swap the D's: same row</Chip>
      <Chip x={1100} y={340} start={mid + 8} end={L4} color={VIO} soft size={52}>swap the O's: same row</Chip>
      <EqSplit x={100} y={560} size={72} parts={[[T`720 \div 2 \div 2`, at(scene, 4, 0.1)], [T`= 720 \div 4`, at(scene, 4, 0.5)], [T`= 180`, at(scene, 4, 0.75)]]} />
      <Label x={100} y={680} center={false} size={48} color={GRN} start={at(scene, 4, 0.8)}>180 different rows</Label>
    </>
  );
};

const OA = ['OODD', 'ODOD', 'ODDO'];
const OB = ['DDOO', 'DODO', 'DOOD'];
const SolOrders: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const ys = [330, 450, 570];
  const mkRow = (w: string, ringIdx: number) => tl(w, (i) => ({ ring: i === ringIdx ? [GRN, L1 + 40] : undefined }));
  return (
    <>
      <Row cx={500} y={170} s={0.85} tiles={tl('DOODLE', (i) => ({ out: i >= 4 ? at(scene, 0, 0.35) : undefined }))} start={0} step={3} end={L1 + 6} />
      {OA.map((w, k) => <Row key={w} cx={330} y={ys[k]} s={0.8} tiles={mkRow(w, 0 === 0 ? w.indexOf('O', 1) : 0)} start={at(scene, 1, 0.45 + k * 0.17)} step={3} />)}
      {OB.map((w, k) => <Row key={w} cx={830} y={ys[k]} s={0.8} tiles={tl(w)} start={at(scene, 2, 0.3 + k * 0.2)} step={3} />)}
      <Chip x={1130} y={215} start={at(scene, 2, 0.8)} color={GRN} size={64}>6 orders</Chip>
      <Row cx={1620} y={330} s={0.55} tiles={tl('LOEODD')} start={L3 + 8} step={3} />
      <Row cx={1620} y={440} s={0.55} tiles={tl('DOLDOE')} start={L3 + 30} step={3} />
      <Label x={1620} y={540} size={44} color={C.muted} start={L3 + 40}>L and E slide in</Label>
      {void L2}
    </>
  );
};

const SolTotal: SceneComponent = ({ scene }) => {
  const L1 = at(scene, 1), L2 = at(scene, 2);
  const end = endOf(scene, 2);
  const ys = [330, 450, 570];
  const dimAt = at(scene, 0, 0.5);
  const R = (w: string, ok: boolean) => tl(w, () => ({ dim: ok ? undefined : dimAt, ring: ok ? [OK, dimAt] : undefined }));
  return (
    <>
      <EqSplit x={100} y={170} size={72} parts={[[T`180 \div 6 =`, at(scene, 1, 0.3)], [T`30`, L2 + 8]]} lastColor="#21c45d" />
      {OA.map((w, k) => <Row key={w} cx={330} y={ys[k]} s={0.8} tiles={R(w, k === 0)} start={0} step={0} />)}
      {OB.map((w, k) => <Row key={w} cx={830} y={ys[k]} s={0.8} tiles={R(w, false)} start={0} step={0} />)}
      <Chip x={1130} y={340} start={at(scene, 0, 0.55)} end={L1} color={OK} size={52}>keep 1 of 6</Chip>
      <ChoiceRow x={100} y={720} size={56} greenAt={end} />
      <Confetti x={1620} y={440} start={end} seed={3} />
      <Badge x={1620} y={440} value="30" sub="B" start={L2 + 6} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f1 = (a: number) => at(scene, 1, a);
  const f2 = (a: number) => at(scene, 2, a);
  const L = f1(0.3), E = f1(0.6);
  const slots: Tile[] = ([
    [[f2(0.15), 'O']], [[L, 'L']], [[f2(0.3), 'O']], [[f2(0.5), 'D']], [[E, 'E']], [[f2(0.7), 'D']],
  ] as [number, string][][]).map((c) => ({ c })).map((t, i) => ({ ...t, at: i * 4, ring: i === 1 ? [GRN, L, L + 40] as Ring : i === 4 ? [GRN, E, E + 40] as Ring : undefined }));
  const end = endOf(scene, 3);
  return (
    <>
      <Row cx={780} y={200} s={1} tiles={slots} start={at(scene, 0, 0.3)} />
      <EqSplit x={100} y={420} size={72} parts={[[T`6`, L], [T`\times 5`, E], [T`= 30`, f1(0.8)]]} />
      <Chip x={100} y={560} start={f2(0.75)} color={VIO} soft size={52}>O, O, D, D from the left: 1 way</Chip>
      <Chip x={1380} y={400} start={at(scene, 3, 0.4)} color={OK} size={64}>30 ✓</Chip>
      <Card x={100} y={680} w={1600} h={120} start={at(scene, 4, 0.2)} color={GRN} />
      <Label x={140} y={705} center={false} size={50} color={C.ink} start={at(scene, 4, 0.3)}>Some letters in a set order? Place the others first.</Label>
      <Chime start={end} />
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const ys = [180, 330, 480, 630];
  const L = [0, 2, 4, 6].map((i) => at(scene, i));
  const s = (i: number, a: number) => at(scene, i, a);
  const q = (w: string, cx: number, st: number, ring?: Ring, idx?: number) => (
    <Row key={w + cx} cx={cx} y={0} s={0.55} tiles={tl(w, (i) => ({ ring: i === idx ? ring : undefined }))} start={st} step={3} />
  );
  void q;
  const R = (y: number, cx: number, w: string, st: number, ring?: [string, number], idx = -1, sc = 0.55) => (
    <Row cx={cx} y={y + 20} s={sc} tiles={tl(w, (i) => ({ ring: i === idx && ring ? [ring[0], ring[1]] : undefined }))} start={st} step={3} />
  );
  return (
    <>
      {ys.map((y, i) => <Card key={y} x={60} y={y} w={1800} h={125} start={L[i]} color={RED} />)}
      <Chip x={100} y={ys[0] + 22} start={L[0] + 6} color={RED} size={48}>Choice C: 45</Chip>
      <EqSplit x={520} y={ys[0] + 28} size={56} parts={[[T`180 \div 4 = 45`, s(0, 0.45)]]} />
      <Chip x={1000} y={ys[0] + 22} start={s(1, 0.2)} color={VIO} soft size={48}>4 letters</Chip>
      <Chip x={1310} y={ys[0] + 22} start={s(1, 0.55)} color={OK} size={48}>6 orders</Chip>

      <Chip x={100} y={ys[1] + 22} start={L[1] + 6} color={RED} size={48}>Choice E: 90</Chip>
      <EqSplit x={520} y={ys[1] + 28} size={56} parts={[[T`180 \div 2 = 90`, s(2, 0.45)]]} />
      {R(ys[1], 1065, 'OODD', s(2, 0.8), undefined, -1, 0.5)}
      {R(ys[1], 1375, 'DDOO', s(2, 0.85), undefined, -1, 0.5)}
      <Label x={1560} y={ys[1] + 34} size={44} color={RED} center={false} start={s(2, 0.9)} end={s(3, 0.2)}>only 2?</Label>
      {R(ys[1], 1685, 'ODOD', s(3, 0.25), undefined, -1, 0.5)}

      <Chip x={100} y={ys[2] + 22} start={L[2] + 6} color={RED} size={48}>Choice D: 60</Chip>
      {R(ys[2], 720, 'OODD', s(4, 0.35))}
      {R(ys[2], 1080, 'ODOD', s(4, 0.6), [RED, s(5, 0.3)], 1)}
      <EqSplit x={1300} y={ys[2] + 36} size={46} parts={[[T`30 + 30 = 60`, s(4, 0.15)]]} end={s(5, 0.35)} />
      <Label x={1300} y={ys[2] + 34} size={44} color={RED} center={false} start={s(5, 0.4)}>a D comes before an O</Label>

      <Chip x={100} y={ys[3] + 22} start={L[3] + 6} color={RED} size={48}>Choice A: 15</Chip>
      {R(ys[3], 700, 'LE', s(6, 0.4))}
      <Label x={820} y={ys[3] + 34} size={44} color={RED} center={false} start={s(6, 0.6)}>never swapped</Label>
      {R(ys[3], 1330, 'LE', s(7, 0.2))}
      {R(ys[3], 1530, 'EL', s(7, 0.4))}
      <EqSplit x={1330} y={ys[3] + 36} size={46} parts={[[T`30 \div 2 = 15`, s(6, 0.5)]]} end={s(7, 0.15)} />
      <Label x={1640} y={ys[3] + 34} size={44} color={OK} center={false} start={s(7, 0.7)}>×2</Label>
    </>
  );
};

// ---------- variant ----------
const VCard: React.FC<{ x: number; w: number; start: number }> = ({ x, w, start }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: 150, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 36px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 38, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, start, 8) }}>
      How many arrangements of RACCOON have both C's to the left of both O's?
    </div>
  );
};
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={420} w={1440} start={at(scene, 1)} />
    <Row cx={700} y={330} s={1} tiles={tl('RACCOON')} pal={PAL_R} start={4} />
    <Chip x={200} y={540} start={at(scene, 1, 0.6)} color={VIO} size={56}>both C's left of both O's</Chip>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard x={420} w={1240} start={0} />
    <Row cx={600} y={380} s={0.8} tiles={tl('RACCOON')} pal={PAL_R} start={0} step={0} />
    <Chip x={160} y={560} start={0} color={VIO} size={56}>both C's left of both O's</Chip>
    <Countdown scene={scene} seconds={5} x={1600} y={560} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const a = (i: number, x: number) => at(scene, i, x);
  const end = endOf(scene, 3);
  // spots 1..7: R at 2, A at 6, N at 4; C, C, O, O fill 1, 3, 5, 7
  const slots: Tile[] = [
    [[a(1, 0.2), 'C']], [[a(0, 0.3), 'R']], [[a(1, 0.4), 'C']], [[a(0, 0.75), 'N']], [[a(1, 0.6), 'O']], [[a(0, 0.55), 'A']], [[a(1, 0.8), 'O']],
  ].map((c, i) => ({ c: c as [number, string][], at: i * 4 }));
  return (
    <>
      <Row cx={960} y={190} s={0.9} tiles={slots} pal={PAL_R} start={0} />
      <EqSplit x={100} y={440} size={72} parts={[[T`7`, a(0, 0.15)], [T`\times 6`, a(0, 0.5)], [T`\times 5`, a(0, 0.8)], [T`=`, a(2, 0.3)], [T`210`, a(3, 0.3)]]} lastColor="#21c45d" />
      <Chip x={100} y={600} start={a(1, 0.85)} color={VIO} soft size={52}>C, C, O, O from the left: 1 way</Chip>
      <Confetti x={1620} y={560} start={end} seed={5} />
      <Badge x={1620} y={560} value="210" sub="ways" start={a(3, 0.4)} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const a = (x: number) => at(scene, 0, x);
  const rt = (i: number, x: number) => at(scene, 1, x) + i;
  const recapTiles: Tile[] = ([[[rt(0, 0.2), 'L']], [[rt(1, 0.6), 'O']], [[rt(2, 0.35), 'E']], [[rt(3, 0.65), 'O']], [[rt(4, 0.7), 'D']], [[rt(5, 0.75), 'D']]] as [number, string][][]).map((c, i) => ({ c, at: L2 + i }));
  const spot = Array.from({ length: 6 }, (_, i) => i);
  return (
    <>
      {spot.map((i) => <Cell key={i} x={150 + i * 270} y={260} w={240} h={150} start={a(0.1 + i * 0.05)} end={L2} color={i === 0 ? OK : '#b5bccd'} bg={i === 0 ? GT : '#fff'} size={48}>{i === 0 ? '1 of 6' : ''}</Cell>)}
      <Label x={960} y={450} size={56} color={C.ink} start={a(0.6)} end={L2}>every order gets an equal share</Label>
      <Row cx={960} y={300} s={1} tiles={recapTiles} start={L2} />
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next one!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-all': SolAll,
  'sol1-orders': SolOrders,
  'sol1-total': SolTotal,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the six tiles on a race track. Not a valid row, no spots, no answer.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Who\u2019s', <span key="u" style={{ color: RED }}>First?</span>]}>
    <div style={{ position: 'relative', width: 640, height: 470 }}>
      {[110, 260, 410].map((y) => <div key={y} style={{ position: 'absolute', left: 0, top: y, width: 640, height: 8, borderRadius: 4, background: '#cfd4e2' }} />)}
      <Row cx={300} y={142} s={0.62} tiles={tl('DOODLE')} start={-100} step={0} />
      <div style={{ position: 'absolute', right: 10, top: 80, width: 14, height: 330, background: `repeating-linear-gradient(#333 0 30px, #fff 30px 60px)`, borderRadius: 4 }} />
    </div>
  </ThumbFrame>
);

void [VT2, Win, Strike];
export type { Scene };
