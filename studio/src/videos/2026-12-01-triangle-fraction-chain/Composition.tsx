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

export const SLUG = '2026-12-01-triangle-fraction-chain';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const GRN = C.primary;
const OK = C.green;
const VIO = C.violet;
const AMB = C.amber;
const RED = C.red;
const MET = '#8d9ab3';
const NEU = '#e8eaf1';

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of the nth spoken occurrence of word `w` in line i (+ offset). Words as in words.json (lowercase). */
const wd = (s: Scene, i: number, w: string, nth = 0, off = 0) => {
  let seen = 0;
  for (const [t, fr] of WS(s, i)) {
    if (t === w && seen++ === nth) return s.lines[i].from + fr + off;
  }
  throw new Error(`word "${w}" #${nth} not in line ${i} of ${s.id}`);
};
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const xc = (s: string | number) => T`\textcolor{#8d9ab3}{\cancel{${s}}}`;
const vN = vc('N');
const fr = (a: string | number, b: string | number) => T`\dfrac{${a}}{${b}}`;

// ---------- building blocks ----------
type Part = { t: React.ReactNode | string; s: number; c?: string; alt?: string; altS?: number; altC?: string };
const p = (t: React.ReactNode | string, s: number, c?: string, alt?: string, altS?: number, altC?: string): Part => ({ t, s, c, alt, altS, altC });

/** Several parts on one baseline, each fading in at its own frame; a part may swap to `alt` at `altS` (same place). Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0].s || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 10, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((pt, i) => {
        const a = pt.alt !== undefined && pt.altS !== undefined ? ease(f, pt.altS, 10) : 0;
        const render = (t: React.ReactNode | string, c: string) => (typeof t === 'string' ? <Tex tex={t} size={size} color={c} /> : t);
        return (
          <span key={i} style={{ display: 'inline-grid', opacity: ease(f, pt.s, 8), transform: `translateY(${(1 - ease(f, pt.s, 10)) * 14}px)`, fontSize: size * 0.78, fontWeight: 800 }}>
            <span style={{ gridArea: '1 / 1', opacity: 1 - a }}>{render(pt.t, pt.c ?? color)}</span>
            {pt.alt !== undefined && <span style={{ gridArea: '1 / 1', opacity: a }}>{render(pt.alt, pt.altC ?? pt.c ?? color)}</span>}
          </span>
        );
      })}
    </div>
  );
};

/** KaTeX centred on (cx, cy). */
const Fx: React.FC<{ cx: number; cy: number; tex: string; size?: number; color?: string; start: number; end?: number }> = ({ cx, cy, tex, size = 84, color = C.ink, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, whiteSpace: 'nowrap', transform: `translate(-50%, calc(-50% + ${(1 - ease(f, start, 12)) * 14}px))`, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>
      <Tex tex={tex} size={size} color={color} />
    </div>
  );
};

const Chip: React.FC<{ x: number; y: number; start: number; end?: number; color: string; size?: number; center?: boolean; soft?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, color, size = 52, center = false, soft = false, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const pp = pop(f, start);
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'}) scale(${pp})`, transformOrigin: center ? '50% 50%' : '0 50%', opacity: ease(f, start, 6) * (1 - ease(f, end - 7, 7)), whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 14,
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '8px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
      {children}
    </div>
  );
};

const Label: React.FC<{ x: number; y: number; start: number; end?: number; size?: number; color?: string; weight?: number; center?: boolean; children: React.ReactNode }> = ({
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = true, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

// ---------- the factor chain: tiles (1 - 1/T) ----------
const S0 = 64; // base font px; a scale of 0.8 gives 51 px
const TW = 250, LW = 330, DW = 90, TG = 14, TH = 176;
type Lab = { tex: string; at: number; end?: number; color?: string; size?: number };
type Item = { kind?: 'tile' | 'dots'; tex: string; w: number; start: number; border?: string; glow?: number; strike?: number; labels?: Lab[]; pulse?: boolean };
const tile = (n: string, start: number, o: Partial<Item> = {}): Item => ({ tex: T`1-\dfrac{1}{${n}}`, w: n.length >= 4 ? LW : TW, start, ...o });
const dots = (start: number, o: Partial<Item> = {}): Item => ({ kind: 'dots', tex: T`\cdots`, w: DW, start, ...o });
const unk = (start: number, o: Partial<Item> = {}): Item => ({ tex: T`1-\dfrac{1}{?}`, w: TW, start, ...o });
const rowW = (items: Item[]) => items.reduce((a, it) => a + it.w, 0) + TG * (items.length - 1);

const TileRow: React.FC<{ items: Item[]; cx: number; y: number; scale?: number }> = ({ items, cx, y, scale = 0.8 }) => {
  const f = useCurrentFrame();
  const W = rowW(items);
  return (
    <div style={{ position: 'absolute', left: cx - W / 2, top: y, width: W, height: TH, display: 'flex', gap: TG, transformOrigin: '50% 0', transform: `scale(${scale})` }}>
      {items.map((it, i) => {
        const e = ease(f, it.start, 10);
        const g = it.glow !== undefined && f >= it.glow ? 10 + 14 * Math.abs(Math.sin((f - it.glow) / 7)) : 0;
        const pl = it.pulse ? 1 + 0.12 * Math.abs(Math.sin(f / 9)) : 1;
        return (
          <div key={i} style={{ position: 'relative', width: it.w, height: TH, opacity: e, transform: `translateY(${(1 - e) * 16}px)` }}>
            {it.kind === 'dots' ? (
              <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pl})` }}>
                <Tex tex={it.tex} size={S0 * 1.3} color={VIO} />
              </div>
            ) : (
              <div style={{ width: '100%', height: '100%', boxSizing: 'border-box', borderRadius: 24, background: NEU, border: `6px solid ${it.border ?? '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: g ? `0 0 ${g}px ${GRN}` : 'none' }}>
                <div style={{ whiteSpace: 'nowrap' }}><Tex tex={it.tex} size={S0} /></div>
              </div>
            )}
            {it.strike !== undefined && f >= it.strike && (
              <div style={{ position: 'absolute', left: 0, top: TH / 2 - 6, width: it.w * ease(f, it.strike, 12), height: 12, borderRadius: 6, background: RED, transform: 'rotate(-8deg)', transformOrigin: '0 50%' }} />
            )}
            {(it.labels ?? []).map((l, k) =>
              f >= l.at && f < (l.end ?? INF) ? (
                <div key={k} style={{ position: 'absolute', left: 0, top: TH + 4, width: it.w, textAlign: 'center', whiteSpace: 'nowrap', opacity: ease(f, l.at, 10) * (1 - ease(f, (l.end ?? INF) - 7, 7)) }}>
                  <Tex tex={l.tex} size={l.size ?? S0 * 1.5} color={l.color ?? MET} />
                </div>
              ) : null,
            )}
          </div>
        );
      })}
    </div>
  );
};
/** The standard chain: (1 - 1/3)(1 - 1/6)(1 - 1/10)(1 - 1/15) ... (1 - 1/5050). */
const chain4 = (st: number, last: Partial<Item> = {}, o: { gap?: number } = {}): Item[] => [
  tile('3', st), tile('6', st + (o.gap ?? 0)), tile('10', st + 2 * (o.gap ?? 0)), tile('15', st + 3 * (o.gap ?? 0)), dots(st + 4 * (o.gap ?? 0)), tile('5050', st + 5 * (o.gap ?? 0), last),
];

// ---------- the question card ----------
const FACT = [fr(1, 3), fr(1, 6), fr(1, 10)].map((x) => T`\Bigl(1-${x}\Bigr)`);
const LASTF = T`\Bigl(1-\dfrac{1}{5050}\Bigr)`;
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz?: number; m1?: number; m2?: number; mf?: [number, number, number, number] }> = ({ x = 60, y = 250, w, sz = 50, m1 = INF, m2 = INF, mf = [INF, INF, INF, INF] }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px 18px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      <div>The triangular numbers are {mk(m1, '1, 3, 6, 10, 15, …')}, and {mk(m2, 'the 100th one is 5050')}. What is the value of</div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 4, whiteSpace: 'nowrap' }}>
        {FACT.map((t, i) => <Mark key={i} on={mf[i]}><Tex tex={t} size={sz + 8} /></Mark>)}
        <Tex tex={T`\cdots`} size={sz + 8} />
        <Mark on={mf[3]}><Tex tex={LASTF} size={sz + 8} /></Mark>
        <Tex tex="?" size={sz + 8} />
      </div>
    </div>
  );
};

const CH = [fr(1, 100), fr(1, 3), fr(103, 303), fr(17, 50), fr(101, 297)];
const ChoiceRow: React.FC<{ x: number; y: number; size?: number; lit?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size = 56, lit = [0, 0, 0, 0, 0], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 20, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CH.map((c, i) => {
        const on = f >= lit[i];
        const pl = ease(f, lit[i], 8) * (1 - ease(f, lit[i] + 8, 14));
        const green = i === 3 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ background: green ? OK : C.card, color: green ? '#fff' : C.ink, borderRadius: 18, padding: '6px 24px', fontSize: size, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 12, opacity: on ? 1 : 0.35, border: `4px solid ${green ? OK : pl > 0.05 ? VIO : 'transparent'}`, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.08 * pl) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : VIO }}>{'ABCDE'[i]}</span>
            <Tex tex={c} size={size} color={green ? '#fff' : C.ink} />
            {green ? <span>✓</span> : null}
          </div>
        );
      })}
    </div>
  );
};

// ---------- a fraction slot (sol1 L5-L7): states swap, tops/bottoms get colour ----------
const Slot: React.FC<{ cx: number; cy: number; states: [number, number, number][]; start: number; topAt?: number; botAt?: number; size?: number }> = ({ cx, cy, states, start, topAt = INF, botAt = INF, size = 84 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  let idx = 0;
  states.forEach((st, k) => { if (f >= st[2]) idx = k; });
  const ct = f >= topAt ? '#7b61ff' : '#333333';
  const cb = f >= botAt ? '#0cc281' : '#333333';
  const tx = (st: [number, number, number]) => T`\dfrac{\textcolor{${ct}}{${st[0]}}}{\textcolor{${cb}}{${st[1]}}}`;
  const e = idx > 0 ? ease(f, states[idx][2], 10) : ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%, -50%) scale(${idx === 0 ? 0.9 + 0.1 * e : 1})`, whiteSpace: 'nowrap' }}>
      {idx > 0 && <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', opacity: 1 - e }}><Tex tex={tx(states[idx - 1])} size={size} /></div>}
      <div style={{ opacity: e }}><Tex tex={tx(states[idx])} size={size} /></div>
    </div>
  );
};
/** Arrow between two slots with a pill label ("+1" / "+3"). */
const Hop: React.FC<{ x1: number; x2: number; y: number; label: string; color: string; start: number; end?: number }> = ({ x1, x2, y, label, color, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const e = ease(f, start, 12);
  const xa = x1 + 70, xb = x2 - 70;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: e * (1 - ease(f, end - 7, 7)) }}>
      <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
        <line x1={xa} y1={y} x2={xa + (xb - xa) * e - 14} y2={y} stroke={color} strokeWidth={8} strokeLinecap="round" />
        <polygon points={`${xa + (xb - xa) * e},${y} ${xa + (xb - xa) * e - 26},${y - 15} ${xa + (xb - xa) * e - 26},${y + 15}`} fill={color} />
      </svg>
      <div style={{ position: 'absolute', left: (x1 + x2) / 2, top: y, transform: 'translate(-50%, -50%)', background: '#fff', border: `4px solid ${color}`, borderRadius: 999, padding: '2px 22px', fontSize: 56, fontWeight: 900, color }}>{label}</div>
    </div>
  );
};

const Sticky: React.FC<{ x: number; y: number; start: number; children: React.ReactNode }> = ({ x, y, start, children }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, background: '#fff1a8', padding: '16px 30px', borderRadius: 10, fontSize: 52, fontWeight: 800, lineHeight: 1.2, boxShadow: '0 10px 24px rgba(30,40,80,0.18)', opacity: ease(f, start, 8), transform: `rotate(-3deg) scale(${pop(f, start)})` }}>{children}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const w = (t: string, n = 0, o = 0) => wd(scene, 0, t, n, o);
  const items: Item[] = [
    tile('3', w('multiplies')), tile('6', w('multiplies', 0, 8)), tile('10', w('multiplies', 0, 16)), tile('15', w('fractions')),
    dots(w('all'), { pulse: true }), tile('5050', w('five'), { glow: w('five') }),
  ];
  return (
    <>
      <TileRow items={items} cx={960} y={300} scale={1.1} />
      <Chip x={960} y={640} center start={w('guess')} color={VIO} size={64}>Guess first!</Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const lit = [w(4, 'a'), w(4, 'b'), w(4, 'c'), w(5, 'd'), w(5, 'e')];
  const items = chain4(0);
  return (
    <>
      <TileRow items={items} cx={960} y={300 - 178 * k} scale={1.1 - 0.3 * k} />
      <QCard y={270} w={1800} sz={50} m1={w(1, 'one')} m2={w(1, 'hundredth')} mf={[w(2, 'one'), w(2, 'one', 2), w(2, 'one', 4), w(3, 'one')]} />
      <ChoiceRow x={80} y={640} size={56} lit={lit} start={w(0, 'hi', 0, 4)} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const l2 = at(scene, 1);
  const labs = (n: number): Lab[] => [{ tex: T`T_{${n}}`, at: w(1, n === 2 ? 'second' : 'triangular', n === 2 ? 0 : 0, (n - 3) * 14) }];
  const items: Item[] = [
    tile('3', 0, { border: GRN, labels: [{ tex: T`\uparrow 3`, at: w(0, 'three'), end: l2, color: GRN }, ...labs(2)] }),
    tile('6', 0, { labels: labs(3) }), tile('10', 0, { labels: labs(4) }), tile('15', 0, { labels: labs(5) }),
    dots(0),
    tile('5050', 0, { border: GRN, labels: [{ tex: T`\uparrow 5050`, at: w(0, 'five'), end: l2, color: GRN }, { tex: T`T_{100}`, at: w(1, 'hundredth') }] }),
  ];
  return (
    <>
      <TileRow items={items} cx={960} y={125} scale={0.85} />
      <EqSplit x={960} y={420} center size={64} parts={[p(T`\text{each factor}=1-\dfrac{1}{\text{triangular number}}`, w(0, 'each'))]} />
      <EqSplit x={960} y={660} center size={64} parts={[p(<span>2nd to</span>, w(1, 'second')), p(<span>100th</span>, w(1, 'hundredth')), p(T`\rightarrow\; 99\text{ factors}`, w(1, 'ninety-nine'), GRN)]} />
    </>
  );
};

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard x={60} y={140} w={1380} sz={48} />
    <ChoiceRow x={60} y={540} size={48} />
    <Countdown scene={scene} seconds={5} x={1675} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: watch the running product ----------
const Sol1: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const end8 = lineEnd(scene, 8);
  const R = [130, 300, 470, 640];
  const SX = [380, 800, 1220, 1640];
  const slotY = 440;
  const hot = INF;
  void hot;
  return (
    <>
      <TileRow items={chain4(L(4))} cx={960} y={120} scale={0.75} />
      {/* phase A: L1-L4, factor by factor */}
      <Win from={0} to={L(4)}>
        <Label x={900} y={185} center={false} size={48} color={MET} start={L(1)}>running product</Label>
        <EqSplit x={100} y={R[0]} size={56} parts={[p(T`1-\dfrac{1}{3}=`, w(0, 'one', 1)), p(fr(2, 3), w(0, 'two'))]} />
        <EqSplit x={100} y={R[1]} size={56} parts={[p(T`1-\dfrac{1}{6}=`, w(1, 'one')), p(fr(5, 6), w(1, 'five'))]} />
        <EqSplit x={100} y={R[2]} size={56} parts={[p(T`1-\dfrac{1}{10}=`, w(2, 'next', 0, 6)), p(fr(9, 10), w(2, 'nine'))]} />
        <EqSplit x={100} y={R[3]} size={56} parts={[p(T`1-\dfrac{1}{15}=`, w(3, 'then', 0, 6)), p(fr(14, 15), w(3, 'fourteen'))]} />
        <EqSplit x={900} y={R[1]} size={56} parts={[p(T`\dfrac{2}{3}\times\dfrac{5}{6}`, w(1, 'together')), p(T`=\dfrac{10}{18}`, w(1, 'ten')), p(T`=\dfrac{5}{9}`, w(1, 'five', 1))]} />
        <EqSplit x={900} y={R[2]} size={56} parts={[
          p(fr(5, 9), w(2, 'five'), undefined, T`\dfrac{5}{\textcolor{#f59f0a}{\cancel{9}}}`, w(2, 'nine', 2)),
          p(T`\times\dfrac{9}{10}`, w(2, 'times'), undefined, T`\times\dfrac{\textcolor{#f59f0a}{\cancel{9}}}{10}`, w(2, 'nine', 2)),
          p(T`=\dfrac{1}{2}`, w(2, 'one')),
        ]} />
        <EqSplit x={900} y={R[3]} size={56} parts={[p(T`\dfrac{1}{2}\times\dfrac{14}{15}`, w(3, 'one')), p(T`=\dfrac{7}{15}`, w(3, 'seven'))]} />
      </Win>
      {/* phase B: L5-L7, the four results in one row */}
      <Win from={L(4)} to={L(7)}>
        <Slot cx={SX[0]} cy={slotY} start={L(4)} size={84} states={[[2, 3, 0], [4, 6, w(4, 'four')]]} topAt={w(5, 'tops')} botAt={w(5, 'bottoms')} />
        <Slot cx={SX[1]} cy={slotY} start={L(4) + 6} size={84} states={[[5, 9, 0]]} topAt={w(5, 'tops')} botAt={w(5, 'bottoms')} />
        <Slot cx={SX[2]} cy={slotY} start={L(4) + 12} size={84} states={[[1, 2, 0], [6, 12, w(4, 'six', 1)]]} topAt={w(5, 'tops')} botAt={w(5, 'bottoms')} />
        <Slot cx={SX[3]} cy={slotY} start={L(4) + 18} size={84} states={[[7, 15, 0]]} topAt={w(5, 'tops')} botAt={w(5, 'bottoms')} />
        {[0, 1, 2].map((k) => (
          <Hop key={`u${k}`} x1={SX[k]} x2={SX[k + 1]} y={300} label="+1" color={VIO} start={w(5, 'one', 0, k * 6)} />
        ))}
        {[0, 1, 2].map((k) => (
          <Hop key={`d${k}`} x1={SX[k]} x2={SX[k + 1]} y={595} label="+3" color={GRN} start={w(5, 'three', 0, k * 6)} />
        ))}
      </Win>
      {[2, 3, 4, 5].map((n, k) => (
        <Label key={`t${n}`} x={SX[k]} y={548} center start={L(6)} end={L(7)} color={MET} size={52}><Tex tex={T`T_{${n}}`} size={52} color={MET} /></Label>
      ))}
      <EqSplit x={960} y={655} center size={64} end={L(7)} parts={[p(T`\text{stop at }T_{${vN}}\;\rightarrow`, w(6, 'stop')), p(T`\dfrac{${vN}+2}{3${vN}}`, w(6, 'n', 1), GRN)]} />
      {/* phase C: L8-L10 */}
      <Fx cx={470} cy={490} tex={T`${vN}=100\;\longrightarrow`} size={84} start={w(7, 'hundredth')} />
      <Fx cx={1000} cy={490} tex={fr(102, 300)} size={100} start={w(7, 'one')} />
      <Chip x={1000} y={262} center start={w(7, 'six')} end={L(8)} color={AMB} soft size={56}>÷ 6</Chip>
      <Chip x={1000} y={625} center start={w(7, 'six')} end={L(8)} color={AMB} soft size={56}>÷ 6</Chip>
      <Fx cx={1420} cy={490} tex={T`=\dfrac{17}{50}`} size={110} color={OK} start={w(8, 'seventeen', 0, 2)} />
      <ChoiceRow x={100} y={665} size={56} start={L(8) + 6} greenAt={end8} />
      <Confetti x={1420} y={490} start={end8} seed={3} />
      <Chime start={end8} />
      <Sticky x={1380} y={640} start={w(9, 'guess')}>pattern = guess…<br />why?</Sticky>
    </>
  );
};

// ---------- solution 2: split every factor ----------
const Sol2: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  return (
    <>
      {/* L1-L3 */}
      <EqSplit x={60} y={130} size={56} end={L(4)} parts={[p(T`T=\dfrac{\text{number}\times\text{next number}}{2}`, w(0, 'number'))]} />
      <EqSplit x={1080} y={130} size={56} end={L(4)} parts={[p(T`10=`, w(0, 'ten')), p(T`\dfrac{4\times 5}{2}`, w(0, 'four'))]} />
      <EqSplit x={100} y={330} size={56} end={L(4)} parts={[p(T`1-\dfrac{1}{10}`, w(1, 'one')), p(T`=1-\dfrac{2}{20}`, w(1, 'one', 2)), p(T`=\dfrac{18}{20}`, w(1, 'eighteen'))]} />
      <EqSplit x={100} y={510} size={56} end={L(4)} parts={[p(T`\dfrac{18}{20}=`, w(2, 'eighteen')), p(fr(3, 4), w(2, 'three')), p(T`\times\dfrac{6}{5}`, w(2, 'times'))]} />
      <Chip x={700} y={520} start={w(2, 'six')} end={L(4)} color={AMB} soft size={52}><Tex tex={T`18=3\times 6`} size={56} color={AMB} /></Chip>
      <Chip x={1230} y={520} start={w(2, 'five')} end={L(4)} color={AMB} soft size={52}><Tex tex={T`20=4\times 5`} size={56} color={AMB} /></Chip>
      <Label x={1450} y={128} center={false} start={w(3, 'four')} end={L(4)} color={VIO} size={52}><Tex tex={T`=T_4`} size={56} color={VIO} /></Label>
      <EqSplit x={100} y={710} size={56} end={L(4)} color={VIO} parts={[p(T`\dfrac{4-1}{4}`, w(3, 'minus')), p(T`\times\dfrac{4+2}{4+1}`, w(3, 'plus'))]} />
      {/* L4: the general split */}
      <EqSplit x={100} y={130} size={56} end={L(9)} parts={[p(T`1-\dfrac{1}{T_{${vN}}}=`, L(4) + 4), p(T`\dfrac{${vN}-1}{${vN}}`, w(4, 'n')), p(T`\times\dfrac{${vN}+2}{${vN}+1}`, w(4, 'times'))]} />
      {/* L5-L6: first parts, teal */}
      <EqSplit x={100} y={305} size={56} end={L(9)} color={GRN} parts={[
        p(fr(1, 2), w(5, 'one'), GRN, T`\dfrac{1}{${xc(2)}}`, w(6, 'cancels')),
        p(T`\cdot\dfrac{2}{3}`, w(5, 'two'), GRN, T`\cdot\dfrac{${xc(2)}}{${xc(3)}}`, w(6, 'cancels', 0, 8)),
        p(T`\cdots`, w(5, 'up'), GRN),
        p(fr(99, 100), w(5, 'ninety-nine'), GRN, T`\dfrac{${xc(99)}}{100}`, w(6, 'cancels', 0, 16)),
        p(T`=\dfrac{1}{100}`, w(6, 'one'), OK),
      ]} />
      {/* L7-L8: second parts, purple */}
      <EqSplit x={100} y={480} size={56} end={L(9)} color={VIO} parts={[
        p(fr(4, 3), w(7, 'four'), VIO, T`\dfrac{${xc(4)}}{3}`, w(8, 'cancels')),
        p(T`\cdot\dfrac{5}{4}`, w(7, 'five'), VIO, T`\cdot\dfrac{${xc(5)}}{${xc(4)}}`, w(8, 'cancels', 0, 8)),
        p(T`\cdots`, w(7, 'up'), VIO),
        p(fr(102, 101), w(7, 'one', 0), VIO, T`\dfrac{102}{${xc(101)}}`, w(8, 'cancels', 0, 16)),
        p(T`=\dfrac{102}{3}`, w(8, 'one'), VIO),
        p(T`=34`, w(8, 'thirty-four'), OK),
      ]} />
      <EqSplit x={100} y={655} size={56} end={L(9)} parts={[p(T`\dfrac{1}{100}\times 34=`, w(8, 'times')), p(T`\dfrac{17}{50}`, w(8, 'seventeen'), OK)]} />
      <Chip x={1450} y={690} start={w(8, 'fifty')} end={L(9)} color={OK} size={56}>D ✓</Chip>
      {/* L9: when to use it */}
      <Card x={260} y={200} w={1400} h={470} start={L(9)} color={VIO} />
      <Label x={960} y={250} start={L(9) + 6} size={64} weight={900}>When to use it</Label>
      <Label x={960} y={380} start={w(9, 'when', 1)} size={60} weight={900} color={VIO}>every factor splits into pieces</Label>
      <Label x={960} y={490} start={w(9, 'pieces')} size={60} weight={900} color={VIO}>that cancel in a chain</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L = (i: number) => at(scene, i);
  const heads: { letter: string; tex: string; first: number; on: [number, number][]; strike?: number }[] = [
    { letter: 'A', tex: fr(1, 100), first: 0, on: [[0, L(2)]] },
    { letter: 'C', tex: fr(103, 303), first: L(2), on: [[L(2), L(3)], [L(4), L(5)]] },
    { letter: 'E', tex: fr(101, 297), first: L(3), on: [[L(3), L(5)]] },
    { letter: 'B', tex: fr(1, 3), first: L(5), on: [[L(5), INF]], strike: w(6, 'only') },
  ];
  const stop = (n: string) => T`\text{stop at }T_{${n}}`;
  return (
    <>
      <Card x={80} y={135} w={1760} h={700} start={0} />
      <div style={{ position: 'absolute', left: 130, top: 160, display: 'flex', gap: 24 }}>
        {heads.map((h, i) => {
          if (f < h.first) return <div key={i} style={{ width: 0 }} />;
          const voiced = h.on.some(([a, b]) => f >= a && f < b);
          return (
            <div key={i} style={{ position: 'relative', background: RED, color: '#fff', borderRadius: 999, padding: '12px 34px', fontSize: 56, fontWeight: 900, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(f, h.first, 8) * (voiced ? 1 : 0.3) }}>
              <span>{h.letter}</span>
              <Tex tex={h.tex} size={50} color="#fff" />
              {h.strike !== undefined && f >= h.strike && <div style={{ position: 'absolute', left: -8, top: '50%', width: `calc(${ease(f, h.strike, 12) * 100}% + 16px)`, height: 10, borderRadius: 5, background: '#222', transform: 'rotate(-3deg)' }} />}
            </div>
          );
        })}
      </div>
      {/* A: keep the first parts, drop the second parts */}
      <Win from={0} to={L(2)}>
        <EqSplit x={140} y={345} size={56} parts={[p(T`\dfrac{1}{100}=`, w(0, 'one')), p(T`\dfrac{1}{2}\cdot\dfrac{2}{3}\cdots\dfrac{99}{100}`, w(0, 'first'), GRN)]} />
        <EqSplit x={140} y={510} size={56} parts={[p(T`\dfrac{4}{3}\cdot\dfrac{5}{4}\cdots\dfrac{102}{101}`, w(0, 'drop'), MET, undefined, undefined), p(T`=34`, w(1, 'thirty-four'), OK)]} />
        <Label x={600} y={530} center={false} start={w(0, 'drop')} end={L(1)} color={RED}>dropped?</Label>
        <EqSplit x={140} y={675} size={56} parts={[p(T`\dfrac{1}{100}\times 34`, w(1, 'answer'))]} />
        <Label x={1130} y={710} center={false} start={w(1, 'thirty-four', 1)} color={RED}>34× too small</Label>
      </Win>
      {/* C: one factor too many */}
      <Win from={L(2)} to={L(3)}>
        <TileRow cx={960} y={320} scale={0.8} items={[...chain4(L(2)).slice(0, 5), tile('5050', L(2)), unk(w(2, 'too'), { border: RED, labels: [{ tex: T`T_{101}`, at: w(2, 'number'), color: RED }] })]} />
        <EqSplit x={140} y={640} size={56} parts={[p(T`\dfrac{103}{303}\;\leftarrow\;`, w(2, 'over')), p(stop('101'), w(2, 'number'))]} />
      </Win>
      {/* E: one factor too few */}
      <Win from={L(3)} to={L(4)}>
        <TileRow cx={960} y={320} scale={0.8} items={[...chain4(L(3)).slice(0, 5), unk(L(3), { border: GRN, labels: [{ tex: T`T_{99}`, at: w(3, 'ninety-ninth'), color: GRN }] }), tile('5050', L(3), { strike: w(3, 'stopping'), labels: [{ tex: T`T_{100}`, at: w(3, 'stopping'), color: RED }] })]} />
        <EqSplit x={140} y={640} size={56} parts={[p(T`\dfrac{101}{297}\;\leftarrow\;`, w(3, 'over')), p(stop('99'), w(3, 'ninety-ninth'))]} />
      </Win>
      {/* both: count the factors */}
      <Win from={L(4)} to={L(5)}>
        <Fx cx={620} cy={450} tex={T`T_{2}`} size={110} color={OK} start={w(4, 'second')} />
        <Fx cx={960} cy={450} tex={T`\cdots`} size={110} color={OK} start={w(4, 'second', 0, 14)} />
        <Fx cx={1300} cy={450} tex={T`T_{100}`} size={110} color={OK} start={w(4, 'hundredth')} />
        <Label x={620} y={550} start={w(4, 'second')} color={OK} size={56}>2nd</Label>
        <Label x={1300} y={550} start={w(4, 'hundredth')} color={OK} size={56}>100th</Label>
        <Label x={960} y={690} start={w(4, 'counting')} color={RED} size={60}>counting slips</Label>
      </Win>
      {/* B: the infinite chain */}
      <Win from={L(5)} to={L(6)}>
        <EqSplit x={960} y={360} center size={80} parts={[p(T`\dfrac{${vN}+2}{3${vN}}`, w(5, 'chain'), GRN), p(T`\;\to\;\dfrac{1}{3}`, w(5, 'toward'), RED)]} />
        <Label x={960} y={590} start={w(5, 'if')} size={56}>if the chain runs forever</Label>
        <Label x={960} y={690} start={w(5, 'never')} size={56} color={RED}>it never reaches it</Label>
      </Win>
      <Win from={L(6)} to={INF}>
        <EqSplit x={140} y={355} size={56} parts={[p(T`\dfrac{17}{50}=`, w(6, 'seventeen')), p(T`\dfrac{${'\\textcolor{#f59f0a}{51}'}}{150}`, w(6, 'fifty-one'))]} />
        <EqSplit x={140} y={545} size={56} parts={[p(T`\dfrac{1}{3}=`, w(6, 'one', 1)), p(T`\dfrac{${'\\textcolor{#f59f0a}{50}'}}{150}`, w(6, 'fifty', 2))]} />
        <Label x={900} y={450} center={false} size={56} color={AMB} start={w(6, 'only')}>51 beats 50</Label>
      </Win>
    </>
  );
};

// ---------- variant ----------
const VARIANT = (st: number[], lastAt: number): Item[] => [
  tile('4', st[0], { labels: [{ tex: T`4=2^{2}`, at: st[2], color: VIO, size: S0 * 1.1 }] }),
  tile('9', st[1], { labels: [{ tex: T`9=3^{2}`, at: st[3], color: VIO, size: S0 * 1.1 }] }),
  dots(lastAt),
  tile('100', lastAt, { labels: [{ tex: T`100=10^{2}`, at: lastAt + 12, color: VIO, size: S0 * 1.1 }] }),
];
const Variant: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  return (
    <>
      <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
      <TileRow items={VARIANT([w(0, 'one'), w(0, 'one', 2), w(0, 'four'), w(0, 'nine')], w(1, 'one', 2))} cx={800} y={260} scale={1.45} />
      <Chip x={800} y={700} center start={w(0, 'square')} color={VIO} soft size={60}>square numbers</Chip>
      <Fx cx={1620} cy={400} tex={T`=\;?`} size={130} start={w(1, 'product')} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={150} start={0} color={GRN} size={56}>Your turn!</Chip>
    <TileRow items={VARIANT([0, 0, INF, INF], 0)} cx={580} y={300} scale={1.1} />
    <Fx cx={1250} cy={400} tex={T`=\;?`} size={110} start={0} />
    <Countdown scene={scene} seconds={5} x={1640} y={590} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const end = lineEnd(scene, 4);
  return (
    <>
      <EqSplit x={100} y={130} size={56} parts={[p(T`1-\dfrac{1}{${vN}^{2}}=`, w(0, 'one')), p(T`\dfrac{${vN}-1}{${vN}}`, w(0, 'n', 1)), p(T`\times\dfrac{${vN}+1}{${vN}}`, w(0, 'times'))]} />
      <EqSplit x={100} y={305} size={56} color={GRN} parts={[
        p(fr(1, 2), w(1, 'one'), GRN, T`\dfrac{1}{${xc(2)}}`, w(1, 'cancel')),
        p(T`\cdot\dfrac{2}{3}`, w(1, 'two'), GRN, T`\cdot\dfrac{${xc(2)}}{${xc(3)}}`, w(1, 'cancel', 0, 8)),
        p(T`\cdots`, w(1, 'to'), GRN),
        p(fr(9, 10), w(1, 'nine'), GRN, T`\dfrac{${xc(9)}}{10}`, w(1, 'cancel', 0, 16)),
        p(T`=\dfrac{1}{10}`, w(1, 'one', 1), OK),
      ]} />
      <EqSplit x={100} y={480} size={56} color={VIO} parts={[
        p(fr(3, 2), w(2, 'three'), VIO, T`\dfrac{${xc(3)}}{2}`, w(2, 'cancel')),
        p(T`\cdot\dfrac{4}{3}`, w(2, 'two'), VIO, T`\cdot\dfrac{${xc(4)}}{${xc(3)}}`, w(2, 'cancel', 0, 8)),
        p(T`\cdots`, w(2, 'to'), VIO),
        p(fr(11, 10), w(2, 'eleven'), VIO, T`\dfrac{11}{${xc(10)}}`, w(2, 'cancel', 0, 16)),
        p(T`=\dfrac{11}{2}`, w(2, 'eleven', 1), OK),
      ]} />
      <EqSplit x={100} y={655} size={56} parts={[
        p(fr(1, 10), w(3, 'one')),
        p(T`\times\dfrac{11}{2}`, w(3, 'eleven')),
        p(T`=\;?`, w(3, 'product'), undefined, T`=\dfrac{11}{20}`, w(4, 'eleven', 0, 2), OK),
      ]} />
      <Confetti x={520} y={730} start={end} seed={9} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, t: string, n = 0, o = 0) => wd(scene, i, t, n, o);
  const L2 = at(scene, 1), L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={250} start={w(0, 'split')} end={L2} size={72} weight={900}>Split each factor</Label>
      <Label x={960} y={360} start={w(0, 'two')} end={L2} size={64} weight={800} color={C.muted}>into 2 simple fractions</Label>
      <Chip x={960} y={500} center start={w(0, 'chains')} end={L2} color={GRN} size={62}>chains cancel end to end</Chip>
      <Label x={960} y={260} start={w(1, 'only')} end={L3 + 400} size={72} weight={900} color={GRN}>Only the first and last pieces survive</Label>
      <Chip x={960} y={420} center start={w(1, 'count')} end={L3 + 400} color={VIO} soft size={64}>Count your factors!</Chip>
      <SignOff start={at(scene, 2, 0.1)} text="Look for pieces that cancel. Happy multiplying!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  sol1: Sol1,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): the factor chain, no answer, no choices.
const tb = (tex: string, w = 240) => (
  <div style={{ width: w, height: 150, boxSizing: 'border-box', borderRadius: 22, background: NEU, border: '6px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', whiteSpace: 'nowrap' }}>
    <Tex tex={tex} size={52} />
  </div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['What', <span key="u" style={{ color: RED }}>Survives?</span>]}>
    <div style={{ width: 690, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30 }}>
      <div style={{ display: 'flex', gap: 16 }}>{tb(T`1-\dfrac{1}{3}`, 210)}{tb(T`1-\dfrac{1}{6}`, 210)}</div>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        {tb(T`1-\dfrac{1}{10}`, 240)}
        <Tex tex={T`\cdots`} size={64} color={VIO} />
        {tb(T`1-\dfrac{1}{5050}`, 300)}
      </div>
    </div>
  </ThumbFrame>
);

export type { Scene };
