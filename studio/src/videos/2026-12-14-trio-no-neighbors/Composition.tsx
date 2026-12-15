import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop, range } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-14-trio-no-neighbors';
const CHIME = staticFile(`${SLUG}/sfx/fs-541985.mp3`); // Freesound CC0, see sfx/FREESOUND-CREDITS.md
const TICK = staticFile(`${SLUG}/sfx/fs-668355.mp3`);

const T = String.raw;
const INF = 1e9;
const OK = C.green;
const GRN = C.primary;
const PUR = C.violet; // Cora
const TEAL = '#0cc281';
const AMB = '#f5a524';
const RED = '#ef4343';
const DISC = '#f6e9d0';
const EDGE = '#d8bd8c';
const GREYC = '#dfe2ea';
const TOK = [PUR, TEAL, AMB];

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9'-]+/).filter(Boolean);

/** Scene-relative frame of a spoken phrase in line i (word timing from words.json). */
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
/** Frames of a run of spoken words in order; `after` = a phrase to start behind. */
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

const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;

// ---------- generic building blocks ----------
type Pos = [number, number];
const mix = (a: Pos, b: Pos, t: number): Pos => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const pulse = (f: number, t: number, dur = 16) => Math.sin(Math.PI * Math.min(1, Math.max(0, (f - t) / dur)));

const EqSplit: React.FC<{ x: number; y: number; parts: [string | React.ReactNode, number][]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 64, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: Math.max(48, size * 0.78), fontWeight: 800, color: C.ink }}>
          {typeof t === 'string' ? <Tex tex={t} size={size} color={i === parts.length - 1 && lastColor ? lastColor : color} /> : t}
        </span>
      ))}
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
  x, y, start, end = INF, size = 52, color = C.ink, weight = 800, center = false, w, children,
}) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, transform: `translateX(${center ? '-50%' : '0'}) translateY(${(1 - ease(f, start, 10)) * 12}px)`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.25, fontSize: Math.max(48, size), fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
  );
};

const Strike: React.FC<{ x: number; y: number; w: number; start: number; end?: number }> = ({ x, y, w, start, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w * ease(f, start, 12), height: 10, borderRadius: 5, background: RED, transform: 'rotate(-2deg)', transformOrigin: '0 50%' }} />;
};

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

// ---------- chairs, tables, rows ----------
const CH = 88; // chair size (px, never scaled: the chair numbers stay >= 48 px)
type CS = { fill?: string; ring?: string; ink?: string; x?: number; sc?: number; op?: number; pos?: Pos; glow?: string; ghost?: boolean };
const ringPos = (cx: number, cy: number, s: number, n: number, i: number): Pos => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return [cx + 300 * s * Math.cos(a), cy + 300 * s * Math.sin(a)];
};
/** Where a person sits: on the table, a bit inside their chair. */
const seatPos = (cx: number, cy: number, s: number, n: number, i: number): Pos => {
  const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
  const r = 300 * s - 76;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};
const rowPos = (x0: number, y: number, k: number, step = 104): Pos => [x0 + CH / 2 + k * step, y];

const Chair: React.FC<{ x: number; y: number; label: string; st: CS }> = ({ x, y, label, st }) => {
  const bad = (st.x ?? 0) > 0;
  return (
    <>
      <div style={{ position: 'absolute', left: x - CH / 2, top: y - CH / 2, width: CH, height: CH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: bad ? GREYC : st.fill ?? '#fff', border: `6px solid ${bad ? '#c4c8d3' : st.ring ?? '#cdb68a'}`, color: bad ? '#9aa0ad' : st.ink ?? C.ink, fontSize: 52, fontWeight: 900,
        opacity: st.op ?? 1, transform: `scale(${st.sc ?? 1})`, boxShadow: st.glow ? `0 0 26px ${st.glow}` : '0 3px 8px rgba(30,40,80,0.12)' }}>
        {label}
        {bad && <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, fontWeight: 900, color: RED, opacity: st.x, lineHeight: 1 }}>✕</div>}
      </div>
    </>
  );
};

/** A glowing arc on the ring between chair i0 and the next chair. */
const Arc: React.FC<{ cx: number; cy: number; s: number; n: number; i0: number; start: number; end?: number; color?: string }> = ({ cx, cy, s, n, i0, start, end = INF, color = '#ffb800' }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const r = 300 * s;
  const a0 = -Math.PI / 2 + (2 * Math.PI * i0) / n;
  const a1 = a0 + (2 * Math.PI) / n;
  const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
  const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
  const d = `M ${p0[0]} ${p0[1]} A ${r} ${r} 0 0 1 ${p1[0]} ${p1[1]}`;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  const g = 0.6 + 0.4 * Math.sin((f - start) / 5);
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }} width={1920} height={1080}>
      <path d={d} fill="none" stroke={color} strokeWidth={30} strokeLinecap="round" opacity={0.35 * g * o} />
      <path d={d} fill="none" stroke={color} strokeWidth={11} strokeLinecap="round" opacity={o} />
    </svg>
  );
};

const Table: React.FC<{ cx: number; cy: number; s: number; n?: number; chair?: (i: number, f: number) => CS | undefined; op?: number; children?: React.ReactNode }> = ({ cx, cy, s, n = 8, chair, op = 1, children }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: op }}>
      <div style={{ position: 'absolute', left: cx - 200 * s, top: cy - 200 * s, width: 400 * s, height: 400 * s, borderRadius: '50%', background: DISC, border: `6px solid ${EDGE}`, boxSizing: 'border-box' }} />
      {children}
      {range(n).map((i) => {
        const st = chair?.(i, f) ?? {};
        const [x, y] = st.pos ?? ringPos(cx, cy, s, n, i);
        const [gx, gy] = ringPos(cx, cy, s, n, i);
        return (
          <div key={i}>
            {st.ghost && <div style={{ position: 'absolute', left: gx - CH / 2, top: gy - CH / 2, width: CH, height: CH, boxSizing: 'border-box', borderRadius: 22, border: `4px dashed ${EDGE}`, opacity: 0.7 }} />}
            <Chair x={x} y={y} label={String(i + 1)} st={st} />
          </div>
        );
      })}
    </div>
  );
};

const ChairRow: React.FC<{ x0: number; y: number; labels: string[]; step?: number; start?: number; chair?: (k: number, f: number) => CS | undefined }> = ({ x0, y, labels, step = 104, start = 0, chair }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: start === 0 ? 1 : ease(f, start, 10) }}>
      {labels.map((l, k) => {
        const st = chair?.(k, f) ?? {};
        const [x, y2] = rowPos(x0, y, k, step);
        return <Chair key={k} x={x} y={y2} label={l} st={st} />;
      })}
    </div>
  );
};

const Tok: React.FC<{ x: number; y: number; color: string; letter?: string; start?: number; end?: number; size?: number; bob?: number }> = ({ x, y, color, letter, start = 0, end = INF, size = 72, bob = 0 }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const p = pop(f, start);
  const dy = bob ? bob * Math.sin(f / 9 + x / 70) : 0;
  return (
    <div style={{ position: 'absolute', left: x - size / 2, top: y - size / 2 + dy, width: size, height: size, borderRadius: '50%', background: color, color: '#fff', border: '5px solid #fff', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, fontWeight: 900, transform: `scale(${Math.min(1.1, p)})`, opacity: 1 - ease(f, end - 7, 7), boxShadow: '0 4px 12px rgba(30,40,80,0.28)' }}>
      {letter}
    </div>
  );
};

const labels = (a: number, b: number) => range(b - a + 1).map((k) => String(a + k));

// ---------- question card and the five answer chips ----------
const QCard: React.FC<{ x: number; y: number; w: number; sz: number; marks?: number[] }> = ({ x, y, w, sz, marks = [] }) => {
  const f = useCurrentFrame();
  const mk = (k: number, children: React.ReactNode) => (marks[k] === undefined ? <span>{children}</span> : <Mark on={marks[k]}>{children}</Mark>);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(0, 'Eight chairs around a round table are numbered 1 to 8')}, {mk(1, 'and chair 8 is next to chair 1')}. {mk(3, 'Three friends')} each pick a chair so that {mk(2, 'no two of them sit next to each other')}. How many seatings are possible?
    </div>
  );
};
const CHOICES = ['48', '60', '96', '120', '336'];
const ChoiceRow: React.FC<{ x: number; y: number; start?: number; pulses?: number[]; greenAt?: number; struck?: Record<number, number>; end?: number }> = ({ x, y, start = 0, pulses = [], greenAt = INF, struck = {}, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 18, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : pulse(f, pulses[i], 26);
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const sk = struck[i] !== undefined && f >= struck[i];
        return (
          <div key={i} style={{ position: 'relative', whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : sk ? C.muted : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? PUR : 'transparent'}`, borderRadius: 18, padding: '6px 22px', fontSize: 48, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            <span style={{ color: green ? '#fff' : C.muted, marginRight: 10 }}>{'ABCDE'[i]}</span>
            {c}{green ? ' ✓' : ''}
            {sk && <div style={{ position: 'absolute', left: 4, right: 4, top: '50%', height: 8, borderRadius: 4, background: RED, transform: 'rotate(-4deg)' }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const L = labels(1, 8);
  return (
    <>
      <Table cx={470} cy={520} s={0.8} />
      <ChairRow x0={1030} y={520} labels={L} />
      {[0, 1, 2].map((k) => (
        <Tok key={k} x={880 + k * 90} y={300} color={TOK[k]} letter={k === 0 ? 'C' : undefined} start={-30} bob={12} />
      ))}
      <Label x={960} y={120} center start={wf(scene, 0, 'round')} size={68} weight={900}>Round or row?</Label>
      <Chip x={1436} y={700} center start={wf(scene, 0, 'guess')} color={PUR} size={56}>Guess now!</Chip>
    </>
  );
};

// ---------- question ----------
const TX = 440;
const TY = 540;
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const cx = 470 - 30 * k, cy = 520 + 20 * k, s = 0.8 - 0.15 * k;
  const one = wf(scene, 1, 'one', 0, 0);
  const pulses = [wf(scene, 4, 'forty-eight'), wf(scene, 4, 'sixty'), wf(scene, 4, 'ninety-six'), wf(scene, 4, 'one hundred twenty'), wf(scene, 4, 'three hundred thirty-six')];
  const num = (i: number) => one + Math.round(i * 3.4);
  const eight = wf(scene, 2, 'eight');
  const chair = (i: number, ff: number): CS => {
    const p = pulse(ff, num(i), 14);
    const e = ff >= wf(scene, 2, 'next') && ff < at(scene, 3) && (i === 0 || i === 7);
    return { sc: 1 + 0.22 * p, ring: p > 0.05 || e ? PUR : undefined, glow: p > 0.05 ? PUR : undefined };
  };
  void eight;
  return (
    <>
      <Table cx={cx} cy={cy} s={s} chair={chair}>
        <Arc cx={cx} cy={cy} s={s} n={8} i0={7} start={wf(scene, 2, 'next')} end={at(scene, 3)} />
      </Table>
      <QCard x={720} y={130} w={1150} sz={50} marks={[wf(scene, 1, 'eight chairs'), wf(scene, 2, 'next to'), wf(scene, 3, 'no two'), wf(scene, 3, 'three friends')]} />
      <ChoiceRow x={720} y={560} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const seat = (i: number) => seatPos(TX, TY, 0.65, 8, i);
  const t1 = wf(scene, 1, 'different');
  const sw = wf(scene, 1, 'who sits');
  const q = ease(f, sw, 16);
  const pa = mix(seat(2), seat(4), q), pb = mix(seat(4), seat(2), q);
  const lit = (i: number): CS | undefined => (f >= t1 && (i === 0 || i === 2 || i === 4) ? { ring: i === 0 ? PUR : i === 2 ? (q > 0.5 ? AMB : TEAL) : q > 0.5 ? TEAL : AMB } : undefined);
  return (
    <>
      <Table cx={TX} cy={TY} s={0.65} chair={lit}>
        <Arc cx={TX} cy={TY} s={0.65} n={8} i0={7} start={wf(scene, 0, 'across')} end={at(scene, 1)} />
      </Table>
      <Tok x={seat(0)[0]} y={seat(0)[1]} color={PUR} letter="C" start={t1} />
      <Tok x={pa[0]} y={pa[1]} color={TEAL} start={t1 + 4} />
      <Tok x={pb[0]} y={pb[1]} color={AMB} start={t1 + 8} />
      <Label x={780} y={130} start={0} color={C.muted} weight={900}>What we know</Label>
      <Label x={780} y={230} start={wf(scene, 0, 'three')} size={56}>3 chairs, no 2 touching</Label>
      <Label x={780} y={316} start={wf(scene, 0, 'across')} size={56} color={RED}>8 and 1 touch too!</Label>
      <Label x={780} y={440} start={t1} size={56} w={1080}>Different people → who sits where counts</Label>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <Table cx={290} cy={480} s={0.45} />
    <QCard x={560} y={130} w={860} sz={48} />
    <ChoiceRow x={560} y={580} />
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </>
);

// ---------- solution 1: seat Cora first ----------
const CX1 = 540;
const CY1 = 540;
const CS1 = 0.8;
const Cora: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tCora = wf(scene, 0, 'cora');
  const flash0 = wf(scene, 1, 'eight');
  const drop = wf(scene, 1, 'chair one');
  const tdrop = ease(f, drop, 14);
  const above: Pos = [CX1, 175];
  const tp = mix(above, seatPos(CX1, CY1, CS1, 8, 0), tdrop);
  const x2 = wf(scene, 2, 'two'), x8 = wf(scene, 2, 'eight');
  const g = sq(scene, 3, 'three seven', 'chairs');
  const run = wf(scene, 3, 'flat');
  const u = ease(f, run, 26);
  const chair = (i: number, ff: number): CS | undefined => {
    if (i === 0 && ff >= drop) return { ring: PUR, glow: PUR };
    if (i === 1 && ff >= x2) return { x: ease(ff, x2, 8) };
    if (i === 7 && ff >= x8) return { x: ease(ff, x8, 8) };
    const fl = ff >= flash0 && ff < drop - 4 ? pulse(ff, flash0 + i * 5, 10) : 0;
    if (i >= 2 && i <= 6) {
      const gt = g[0] + ((i - 2) * (g[1] - g[0])) / 4;
      const st: CS = { ring: ff >= gt ? OK : undefined, glow: ff >= gt ? OK : undefined };
      if (ff >= run) {
        st.pos = mix(ringPos(CX1, CY1, CS1, 8, i), rowPos(980, 520, i - 2, 108), u);
        st.ghost = true;
      }
      return st;
    }
    return fl > 0.05 ? { sc: 1 + 0.2 * fl, ring: PUR } : undefined;
  };
  const rx = (k: number) => rowPos(980, 520, k, 108)[0];
  return (
    <>
      <Table cx={CX1} cy={CY1} s={CS1} chair={chair} />
      <Tok x={tp[0]} y={tp[1]} color={PUR} letter="C" start={tCora} />
      <Label x={CX1 + 60} y={140} start={tCora} size={56} color={PUR} weight={900}>Cora</Label>
      <EqSplit x={960} y={170} parts={[[W('Cora:'), wf(scene, 1, 'cora')], [W('8 choices'), flash0]]} />
      <Label x={960} y={260} start={x2} size={52} color={RED}>next to Cora → off limits</Label>
      <Label x={rx(2)} y={400} center start={wf(scene, 3, 'five')} size={56} color={OK}>row of 5</Label>
      <div style={{ position: 'absolute', left: rx(0) - 30, top: 590, width: rx(4) - rx(0) + 60, height: 14, borderLeft: `6px solid ${OK}`, borderRight: `6px solid ${OK}`, borderBottom: `6px solid ${OK}`, boxSizing: 'border-box', opacity: ease(f, wf(scene, 3, "don't"), 10) }} />
      <Label x={rx(2)} y={620} center start={wf(scene, 3, "don't")} size={52} color={OK}>3 and 7 don't touch</Label>
    </>
  );
};

// ---------- solution 1: pairs in the row of five ----------
const PAIRS = [[3, 4], [3, 5], [3, 6], [3, 7], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7]];
const BADP = [0, 4, 7, 9];
const RX = 720;
const RYP = 250;
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L1 = at(scene, 1), L2 = at(scene, 2), L3 = at(scene, 3);
  const cell = (k: number): Pos => [RX + (k % 5) * 170, 370 + Math.floor(k / 5) * 90];
  const pc = wf(scene, 1, 'make');
  const pt = (k: number) => pc + Math.round(k * 2.4);
  const bad = wf(scene, 1, 'four');
  const good = wf(scene, 2, 'six');
  const sw = wf(scene, 3, 'swap');
  const q = ease(f, sw, 14);
  const cxm = (k: number) => rowPos(RX, RYP, k, 120)[0];
  const tk = wf(scene, 3, 'friends');
  const chair = (i: number): CS | undefined => {
    if (i === 1 || i === 7) return { x: 1 };
    if (i === 0) return { ring: PUR };
    return { op: 0.25 };
  };
  const a: Pos = mix([cxm(0), 170], [cxm(2), 170], q), b: Pos = mix([cxm(2), 170], [cxm(0), 170], q);
  return (
    <>
      <Table cx={300} cy={580} s={0.5} chair={chair} />
      <Tok x={seatPos(300, 580, 0.5, 8, 0)[0]} y={seatPos(300, 580, 0.5, 8, 0)[1]} color={PUR} letter="C" />
      <ChairRow x0={RX} y={RYP} step={120} labels={labels(3, 7)} chair={(k, ff) => ((k === 0 || k === 2) && ff >= tk ? { ring: (k === 0) === (ff < sw + 7) ? TEAL : AMB } : undefined)} />
      <Win to={L3}>
        <Tok x={cxm(1) - 60} y={150} color={TEAL} start={0} bob={10} />
        <Tok x={cxm(1) + 60} y={150} color={AMB} start={4} bob={10} />
      </Win>
      <Label x={1360} y={225} start={wf(scene, 0, 'two')} end={L3} size={52} color={C.muted}>2 friends, 5 chairs</Label>
      {PAIRS.map(([p, qq], k) => {
        const [x, y] = cell(k);
        const isBad = BADP.includes(k);
        const t = pt(k);
        if (f < t) return null;
        const red = isBad && f >= bad + BADP.indexOf(k) * 4;
        const dimmed = isBad && f >= good;
        const hot = !isBad && f >= good;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 150, height: 70, boxSizing: 'border-box', borderRadius: 18, background: hot ? 'rgba(33,196,93,0.18)' : '#fff', border: `5px solid ${red ? RED : hot ? OK : '#cfd4e2'}`, color: red ? RED : C.ink, fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, t, 6) * (dimmed ? 0.45 : 1), transform: `scale(${Math.min(1, pop(f, t))})`, boxShadow: hot ? `0 0 16px ${OK}` : 'none' }}>
            {p}·{qq}
            {red && <div style={{ position: 'absolute', left: 6, right: 6, top: '50%', height: 7, borderRadius: 4, background: RED, transform: 'rotate(-6deg)' }} />}
          </div>
        );
      })}
      <Chip x={1590} y={380} start={wf(scene, 1, 'pairs')} color={PUR} soft size={50}>10 pairs</Chip>
      <Label x={1600} y={470} start={bad} size={50} color={RED}>4 touch</Label>
      <EqSplit x={RX} y={570} parts={[[T`10 - 4 =`, wf(scene, 2, 'ten')], [T`6`, good]]} lastColor={OK} />
      <Label x={RX + 520} y={575} start={good} size={50} color={OK}>good pairs</Label>
      <Label x={1360} y={225} start={wf(scene, 3, 'two seatings')} size={52} color={C.ink} weight={900}>2 seatings</Label>
      <EqSplit x={RX} y={690} parts={[[T`6 \times 2 =`, wf(scene, 3, 'six')], [T`12`, wf(scene, 3, 'twelve')]]} lastColor={OK} />
      <Win from={tk}>
        <Tok x={a[0]} y={a[1]} color={TEAL} start={tk} />
        <Tok x={b[0]} y={b[1]} color={AMB} start={tk} />
      </Win>
      <div style={{ display: 'none' }}>{L1}{L2}</div>
    </>
  );
};

// ---------- solution 1: the total ----------
const Total1: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 2);
  const w0 = wf(scene, 0, 'eight');
  const tw = wf(scene, 0, 'twelve');
  const walk = (i: number) => w0 + i * 8;
  const ringAt = (i: number, ff: number) => ff >= walk(i) && ff < walk(i) + 8 && ff < tw;
  const chair = (i: number, ff: number): CS | undefined => (ringAt(i, ff) ? { ring: PUR, glow: PUR, sc: 1.12 } : undefined);
  const cx = 540, cy = 540, s = 0.8;
  return (
    <>
      <Table cx={cx} cy={cy} s={s} chair={chair} />
      <Tok x={seatPos(cx, cy, s, 8, 0)[0]} y={seatPos(cx, cy, s, 8, 0)[1]} color={PUR} letter="C" start={0} end={w0} />
      {range(8).map((i) => {
        const t = tw + i * 3;
        const [x, y] = seatPos(cx, cy, s, 8, i);
        if (f < t) return null;
        return (
          <div key={i} style={{ position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: '50%', background: PUR, color: '#fff', fontSize: 48, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.05, pop(f, t))})`, boxShadow: '0 4px 12px rgba(30,40,80,0.25)' }}>12</div>
        );
      })}
      <ChoiceRow x={900} y={130} greenAt={end} />
      <EqSplit x={1000} y={380} size={96} parts={[[T`8 \times`, wf(scene, 1, 'eight')], [T`12 =`, wf(scene, 1, 'twelve')], [T`96`, at(scene, 2)]]} lastColor={OK} />
      <Confetti x={1560} y={640} start={end} seed={13} />
      <Badge x={1560} y={640} value="96" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: pick the three chairs, cross out bad sets ----------
const S2X = 400;
const S2Y = 500;
const S2S = 0.6;
const Frac: React.FC<{ x: number; y: number; num: [string, number][]; den: [string, number][]; size?: number; tail?: React.ReactNode }> = ({ x, y, num, den, size = 60, tail }) => {
  const f = useCurrentFrame();
  if (f < num[0][1]) return null;
  const row = (a: [string, number][]) => (
    <div style={{ display: 'flex', gap: 14, justifyContent: 'center', minWidth: 330 }}>
      {a.map(([t, s], i) => <span key={i} style={{ opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 12}px)` }}><Tex tex={t} size={size} /></span>)}
    </div>
  );
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 18, whiteSpace: 'nowrap' }}>
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
        {row(num)}
        <div style={{ height: 6, background: C.ink, borderRadius: 3, margin: '4px 0', opacity: ease(f, num[0][1], 8) }} />
        {row(den)}
      </div>
      {tail}
    </div>
  );
};

const Sets: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const pick = sq(scene, 0, 'three', 'just the');
  const lit1 = [pick[0], pick[0] + 6, pick[0] + 12];
  const t3 = sq(scene, 2, 'one two three', 'like');
  const stepT = t3[2] + 8;
  const step = Math.max(0, Math.floor((f - stepT) / 5)) + 1;
  const run = f < stepT ? 0 : Math.min(7, step);
  const t5 = { one: wf(scene, 4, 'one', 0, 0), two: wf(scene, 4, 'two'), eight: wf(scene, 4, 'eight'), three: wf(scene, 4, 'three'), four: wf(scene, 4, 'four') };
  const p6 = wf(scene, 5, 'eight');
  const chair = (i: number, ff: number): CS | undefined => {
    if (ff < L2 && ff >= lit1[0]) {
      const k = [1, 3, 6].indexOf(i);
      if (k >= 0 && ff >= lit1[k]) return { fill: 'rgba(33,196,93,0.25)', ring: OK, glow: OK };
      return undefined;
    }
    if (ff >= L3 && ff < L4 && ff >= t3[0]) {
      const idx = [0, 1, 2].indexOf(i);
      if (ff < stepT) return idx >= 0 && ff >= t3[idx] ? { fill: 'rgba(239,67,67,0.22)', ring: RED, glow: RED } : undefined;
      const hit = [0, 1, 2].some((d) => (run + d) % 8 === i);
      return hit ? { fill: 'rgba(239,67,67,0.22)', ring: RED, glow: RED } : undefined;
    }
    if (ff >= L6 && ff >= p6) {
      const run6 = Math.min(7, Math.floor((ff - p6) / 8));
      return i === run6 || i === (run6 + 1) % 8 ? { fill: 'rgba(239,67,67,0.22)', ring: RED, glow: RED } : undefined;
    }
    if (ff >= L5) {
      if ((i === 0 && ff >= t5.one) || (i === 1 && ff >= t5.two)) return { fill: 'rgba(239,67,67,0.22)', ring: RED, glow: RED };
      if (i === 7 && ff >= t5.eight) return { x: ease(ff, t5.eight, 8) };
      if (i === 2 && ff >= t5.three) return { x: ease(ff, t5.three, 8) };
      if (i >= 3 && i <= 6 && ff >= t5.four + (i - 3) * 4) return { fill: 'rgba(33,196,93,0.25)', ring: OK, glow: OK };
    }
    return undefined;
  };
  const n8 = wf(scene, 1, 'eight', 0, 0, 1);
  const nums = sq(scene, 1, 'eight seven six', 'chairs');
  const dens = sq(scene, 1, 'three two one', 'over');
  const f56 = wf(scene, 1, 'fifty-six');
  void n8;
  return (
    <>
      <Table cx={S2X} cy={S2Y} s={S2S} chair={chair} />
      <Win to={L2}>
        <Label x={780} y={200} start={wf(scene, 0, 'first')} size={60} weight={900}>Step 1: pick the chairs</Label>
        <Label x={780} y={300} start={wf(scene, 0, 'then seat')} size={60} weight={900} color={PUR}>Step 2: seat the friends</Label>
      </Win>
      <Win from={L2 - 2} to={L3}>
        <Frac x={780} y={220} num={[[T`8`, nums[0]], [T`\times 7`, nums[1]], [T`\times 6`, nums[2]]]} den={[[T`3`, dens[0]], [T`\times 2`, dens[1]], [T`\times 1`, dens[2]]]}
          tail={<span style={{ opacity: ease(f, f56, 8), display: 'flex', alignItems: 'center', gap: 14, fontSize: 60 }}><Tex tex={T`= 56`} size={72} color={OK} /><span style={{ fontSize: 56, fontWeight: 800 }}>sets</span></span>} />
      </Win>
      <Chip x={780} y={140} start={L3} color={OK} soft size={52}>56 sets</Chip>
      {/* L3: type 1 */}
      <div style={{ position: 'absolute', left: 780, top: 250, display: 'flex', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900 }}>
        <span style={{ color: RED, opacity: ease(f, wf(scene, 2, 'type'), 8) }}>Type 1:</span>
        <span style={{ opacity: ease(f, t3[0] - 40, 8) }}>3 in a row</span>
      </div>
      <Chip x={1330} y={250} start={wf(scene, 2, 'eight')} color={RED} size={52}>8 sets</Chip>
      {/* L4: type 2 */}
      <div style={{ position: 'absolute', left: 780, top: 360, display: 'flex', gap: 18, whiteSpace: 'nowrap', fontSize: 56, fontWeight: 900 }}>
        <span style={{ color: RED, opacity: ease(f, wf(scene, 3, 'type'), 8) }}>Type 2:</span>
        <span style={{ opacity: ease(f, wf(scene, 3, 'touching'), 8) }}>pair</span>
        <span style={{ opacity: ease(f, wf(scene, 3, 'loner'), 8) }}>+ loner</span>
      </div>
      <Chip x={1450} y={365} start={wf(scene, 5, 'touching')} color={RED} size={52}>8 pairs</Chip>
      {/* L5 */}
      <Label x={780} y={470} start={t5.four} size={54} color={OK}>4 loner spots</Label>
      {/* L6 */}
      <EqSplit x={780} y={590} parts={[[T`8 \times`, wf(scene, 5, 'eight')], [T`4`, wf(scene, 5, 'four')], [T`= 32`, wf(scene, 5, 'thirty-two')]]} size={72} lastColor={RED} />
      <Chip x={1330} y={590} start={wf(scene, 5, 'bad')} color={RED} size={52}>bad sets</Chip>
      <div style={{ display: 'none' }}>{L6}</div>
    </>
  );
};

// ---------- solution 2: total ----------
const PERMS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
const Total2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 3);
  const L2 = at(scene, 1);
  const L5 = at(scene, 4);
  const tfill = wf(scene, 1, 'fill');
  const mt = (k: number) => wf(scene, 1, 'ways') + k * 6;
  const shown = PERMS.filter((_, k) => f >= mt(k)).length;
  const perm = PERMS[shown > 0 ? shown - 1 : 0];
  const chair = (i: number, ff: number): CS | undefined => ((i === 0 || i === 2 || i === 4) && ff >= wf(scene, 0, 'good') ? { fill: 'rgba(33,196,93,0.25)', ring: OK, glow: OK } : undefined);
  const e1 = sq(scene, 0, 'fifty-six minus eight minus thirty-two leaves sixteen');
  const t3 = sq(scene, 1, 'three times two times one', 'in');
  return (
    <>
      <Table cx={S2X} cy={S2Y} s={S2S} chair={chair} />
      {f >= tfill && [0, 2, 4].map((c, k) => {
        const [x, y] = seatPos(S2X, S2Y, S2S, 8, c);
        return <Tok key={k} x={x} y={y} color={TOK[perm[k]]} letter={perm[k] === 0 ? 'C' : undefined} start={tfill + k * 4} />;
      })}
      <ChoiceRow x={780} y={130} start={0} greenAt={end} />
      <EqSplit x={780} y={225} parts={[[T`56`, e1[0]], [T`- 8`, e1[2]], [T`- 32`, e1[4]], [T`= 16`, e1[6]]]} lastColor={OK} />
      <Chip x={1400} y={225} start={wf(scene, 0, 'good')} color={OK} soft size={50}>good sets</Chip>
      {PERMS.map((p, k) => {
        const x = 780 + (k % 3) * 290, y = 330 + Math.floor(k / 3) * 86;
        if (f < mt(k)) return null;
        return (
          <div key={k} style={{ position: 'absolute', left: x, top: y, width: 250, height: 74, boxSizing: 'border-box', borderRadius: 18, background: '#fff', border: '4px solid #cfd4e2', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${Math.min(1, pop(f, mt(k)))})`, opacity: ease(f, mt(k), 6) }}>
            {p.map((c, j) => <div key={j} style={{ width: 52, height: 52, borderRadius: '50%', background: TOK[c], border: '4px solid #fff', boxShadow: '0 2px 6px rgba(30,40,80,0.3)' }} />)}
          </div>
        );
      })}
      <EqSplit x={780} y={520} parts={[[T`3`, t3[0]], [T`\times 2`, t3[1]], [T`\times 1`, t3[2]], [T`= 6`, wf(scene, 1, 'six')]]} lastColor={OK} />
      <Label x={1250} y={525} start={wf(scene, 1, 'six')} size={50} color={OK}>orders</Label>
      <EqSplit x={780} y={620} parts={[[T`16 \times`, wf(scene, 2, 'sixteen')], [T`6 =`, wf(scene, 2, 'six')], [T`96`, at(scene, 3)]]} lastColor={OK} />
      <Confetti x={1700} y={560} start={end} seed={17} />
      <Badge x={1700} y={560} value="96" start={end} />
      <Chime start={end} />
      <Chip x={780} y={730} start={wf(scene, 4, 'the bad sets')} color={PUR} soft size={50}>Use it when bad sets are easy to list</Chip>
      <div style={{ display: 'none' }}>{L2}{L5}</div>
    </>
  );
};

// ---------- traps ----------
const TTX = 330;
const TTY = 500;
const TTS = 0.5;
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4), L5 = at(scene, 5), L6 = at(scene, 6);
  const rowT = wf(scene, 0, 'straight');
  const t1 = wf(scene, 0, 'one', 0, 0), t8 = wf(scene, 0, 'eight');
  const dont = wf(scene, 0, "don't");
  const A = at(scene, 1);
  const bt = [wf(scene, 1, 'three'), wf(scene, 1, 'four'), wf(scene, 1, 'five'), wf(scene, 1, 'six')];
  const l3 = { row: wf(scene, 3, 'the row'), d: wf(scene, 3, 'one hundred twenty'), forget: wf(scene, 3, 'forget'), eight: wf(scene, 3, 'eight'), touches: wf(scene, 3, 'touches'), one: wf(scene, 3, 'one', 0, 0, 1) };
  const rowEnd = wf(scene, 3, 'and');
  const rowChair = (k: number, ff: number): CS | undefined => {
    if (ff < A) return ff >= t1 && k === 0 ? { ring: AMB } : ff >= t8 && k === 7 ? { ring: AMB } : undefined;
    if (ff < L2) {
      if (k === 0 || k === 7) return { ring: OK, glow: OK };
      const j = bt.filter((x) => ff >= x).length - 1;
      return j >= 0 && k === 2 + j ? { ring: OK, glow: OK } : undefined;
    }
    if (ff < L3) return k === 0 || k === 7 || k === 3 ? { ring: OK, glow: OK } : undefined;
    return undefined;
  };
  const bx = 800;
  const cardBox = (start: number, end: number, h = 560) => (
    <div style={{ position: 'absolute', left: 780, top: 150, width: 1080, height: h, boxSizing: 'border-box', background: '#fff', border: `6px solid ${RED}`, borderRadius: 30, boxShadow: '0 6px 24px rgba(30,40,80,0.08)', opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }} />
  );
  const trapChip = (txt: string, start: number, end: number, struck?: number) => (
    f >= start && f < end ? (
      <div style={{ position: 'absolute', left: 830, top: 190, display: 'inline-block', fontSize: 100, fontWeight: 900, color: struck !== undefined && f >= struck ? C.muted : RED, opacity: ease(f, start, 8), transform: `scale(${Math.min(1.05, pop(f, start))})`, transformOrigin: '0 50%', whiteSpace: 'nowrap' }}>
        {txt}
        {struck !== undefined && f >= struck && <div style={{ position: 'absolute', left: -10, right: -10, top: '52%', height: 12, borderRadius: 6, background: RED, transform: 'rotate(-3deg)', width: `${ease(f, struck, 12) * 100 + 4}%` }} />}
      </div>
    ) : null
  );
  return (
    <>
      <Table cx={TTX} cy={TTY} s={TTS}>
        <Arc cx={TTX} cy={TTY} s={TTS} n={8} i0={7} start={dont} end={A} color={RED} />
      </Table>
      {/* L1-L2: the straight row */}
      <Win from={rowT} to={rowEnd}>
        <ChairRow x0={bx} y={330} labels={labels(1, 8)} step={104} chair={rowChair} />
        <Label x={bx + 416} y={410} center start={dont} end={A} size={52} color={RED}>don't touch</Label>
        <Chip x={bx + 416} y={150} center start={wf(scene, 2, 'four')} color={OK} size={56}>+4 sets</Chip>
        <EqSplit x={bx} y={500} parts={[[T`20`, wf(scene, 2, 'twenty')], [W('sets'), wf(scene, 2, 'sets', 0, 0, 1)], [T`\times 6`, wf(scene, 2, 'six')], [T`= 120`, wf(scene, 2, 'one hundred twenty')]]} lastColor={RED} />
        <Chip x={bx + 416} y={640} center start={wf(scene, 3, 'row gives')} color={OK} size={76}>Row wins!</Chip>
      </Win>
      {/* L3: D 120 */}
      {cardBox(l3.d, L4, 330)}
      {trapChip('D 120', l3.d, L4, wf(scene, 3, 'forget'))}
      <EqSplit x={830} y={380} size={66} end={L4} parts={[[W('forgot: chair'), l3.forget], [W('8'), l3.eight], [W('touches chair'), l3.touches], [W('1'), l3.one]]} />
      {/* L4: A 48 */}
      {cardBox(L4, L5, 520)}
      {trapChip('A 48', L4, L5, wf(scene, 4, 'but'))}
      <EqSplit x={830} y={350} size={70} end={L5} parts={[[T`16`, wf(scene, 4, 'sixteen')], [T`\times 3`, wf(scene, 4, 'by', 0, 0)], [T`= 48`, wf(scene, 4, 'forty-eight')]]} />
      <EqSplit x={830} y={500} size={70} end={L5} parts={[[T`3 \times 2 \times 1 = 6`, wf(scene, 4, 'ordered')], [W('orders'), wf(scene, 4, 'six')]]} color={OK} lastColor={OK} />
      {/* L5: B 60 */}
      {cardBox(L5, L6, 500)}
      {trapChip('B 60', L5, L6, wf(scene, 5, 'times'))}
      <EqSplit x={830} y={350} size={70} end={L6} parts={[[T`20`, wf(scene, 5, 'twenty')], [T`\times 3`, wf(scene, 5, 'times')], [T`= 60`, wf(scene, 5, 'sixty')]]} />
      <Chip x={830} y={500} start={wf(scene, 5, 'both')} end={L6} color={AMB} soft size={52}>row + × 3</Chip>
      {/* L6: E 336 */}
      {cardBox(L6, INF, 500)}
      {trapChip('E 336', L6, INF, wf(scene, 6, 'ignoring'))}
      <EqSplit x={830} y={350} size={70} parts={[[T`8`, wf(scene, 6, 'eight')], [T`\times 7`, wf(scene, 6, 'seven')], [T`\times 6`, wf(scene, 6, 'six')], [T`= 336`, wf(scene, 6, 'six', 0, 12)]]} />
      <Chip x={830} y={500} start={wf(scene, 6, 'ignoring')} color={AMB} soft size={52}>no rule</Chip>
    </>
  );
};

// ---------- variant ----------
const VX = 470;
const VY = 520;
const VS = 0.8;
const Variant: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tTen = wf(scene, 0, 'ten');
  const t3 = wf(scene, 0, 'three', 0, 0, 0);
  return (
    <>
      <Table cx={VX} cy={VY} s={VS} n={10}>
        <Arc cx={VX} cy={VY} s={VS} n={10} i0={9} start={tTen} />
      </Table>
      <EqSplit x={900} y={140} parts={[[W('10 chairs'), tTen], [W('and 3 friends'), wf(scene, 0, 'same three', 1)]]} size={70} />
      {[0, 1, 2].map((k) => <Tok key={k} x={960 + k * 100} y={330} color={TOK[k]} letter={k === 0 ? 'C' : undefined} start={t3} bob={10} />)}
      <div style={{ position: 'absolute', left: 900, top: 440, width: 960, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '20px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 56, fontWeight: 700, lineHeight: 1.35, ...fadeUp(f, at(scene, 1), 10) }}>
        No two next to each other. How many seatings?
      </div>
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Table cx={290} cy={480} s={0.6} n={10} />
    <div style={{ position: 'absolute', left: 560, top: 130, width: 860, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      10 chairs around a round table, and chair 10 is next to chair 1. The same 3 friends sit so that no two are next to each other. How many seatings?
    </div>
    <Countdown scene={scene} seconds={5} x={1660} y={600} tick={TICK} />
  </>
);

// ---------- variant answer ----------
const AX = 420;
const AY = 540;
const AS = 0.7;
const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const end = lineEnd(scene, 4);
  const drop = wf(scene, 0, 'chair one');
  const x2 = wf(scene, 0, 'two'), x10 = wf(scene, 0, 'ten');
  const run = wf(scene, 0, 'a row');
  const u = ease(f, run, 26);
  const tp = mix([AX, 175], seatPos(AX, AY, AS, 10, 0), ease(f, drop, 14));
  const chair = (i: number, ff: number): CS | undefined => {
    if (i === 0 && ff >= drop) return { ring: PUR, glow: PUR };
    if (i === 1 && ff >= x2) return { x: ease(ff, x2, 8) };
    if (i === 9 && ff >= x10) return { x: ease(ff, x10, 8) };
    if (i >= 2 && i <= 8 && ff >= run) return { pos: mix(ringPos(AX, AY, AS, 10, i), rowPos(880, 250, i - 2, 104), u), ghost: true };
    return undefined;
  };
  const sx = (w: number) => w;
  return (
    <>
      <Table cx={AX} cy={AY} s={AS} n={10} chair={chair} />
      <Tok x={tp[0]} y={tp[1]} color={PUR} letter="C" start={0} />
      <Label x={880 + 3 * 104 + 44} y={340} center start={wf(scene, 0, 'seven')} size={52} color={OK}>row of 7</Label>
      <EqSplit x={880} y={420} parts={[[T`21`, wf(scene, 1, 'twenty-one')], [W('pairs'), wf(scene, 1, 'pairs')]]} />
      <EqSplit x={880} y={510} parts={[[T`21 - 6 =`, wf(scene, 1, 'six')], [T`15`, wf(scene, 1, 'fifteen')], [W('good pairs'), wf(scene, 1, 'good')]]} lastColor={OK} />
      <EqSplit x={880} y={600} parts={[[W('swap:'), wf(scene, 2, 'swap')], [T`\times 2`, wf(scene, 2, 'times')]]} />
      <EqSplit x={880} y={690} parts={[[W("Cora's chairs:"), wf(scene, 2, 'cora')], [T`\times 10`, wf(scene, 2, 'times', 0, 0, 1)]]} />
      <EqSplit x={880} y={780} parts={[[T`10`, wf(scene, 3, 'ten')], [T`\times 15`, wf(scene, 3, 'fifteen')], [T`\times 2 =`, wf(scene, 3, 'two')], [T`300`, at(scene, 4)]]} size={64} lastColor={OK} />
      <Confetti x={1720} y={580} start={end} seed={21} />
      <Badge x={1720} y={580} value="300" start={end} />
      <Label x={1720} y={720} center start={end} size={52} color={OK} weight={900}>300 seatings</Label>
      <Chime start={end} />
      <div style={{ display: 'none' }}>{sx(0)}</div>
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const cx = 470, cy = 600, s = 0.65;
  const t0 = wf(scene, 0, 'seat one');
  const run = wf(scene, 0, 'opens');
  const u = ease(f, run, 28);
  const sw = wf(scene, 1, 'swap');
  const q = ease(f, sw, 14);
  const chair = (i: number): CS | undefined => {
    if (i === 1 || i === 7) return { x: 1 };
    if (i === 0) return { ring: PUR, glow: PUR };
    if (i >= 2 && i <= 6) {
      const k = i - 2;
      const st: CS = f >= run ? { pos: mix(ringPos(cx, cy, s, 8, i), rowPos(940, 600, k, 104), u), ghost: true } : {};
      if (f >= L2 && (k === 0 || k === 2)) { st.ring = (k === 0) === (f < sw + 7) ? TEAL : AMB; }
      return st;
    }
    return undefined;
  };
  const a: Pos = mix(rowPos(940, 600, 0, 104), rowPos(940, 600, 2, 104), q), b: Pos = mix(rowPos(940, 600, 2, 104), rowPos(940, 600, 0, 104), q);
  const sp = seatPos(cx, cy, s, 8, 0);
  return (
    <>
      <Table cx={cx} cy={cy} s={s} chair={chair} />
      <Tok x={sp[0]} y={sp[1]} color={PUR} letter="C" start={t0} />
      <Win to={L2}>
        <Label x={960} y={140} center start={t0} size={76} weight={900}>Seat one person first</Label>
        <Label x={960} y={240} center start={wf(scene, 0, 'the circle')} size={64} weight={800} color={OK}>the circle opens into a row</Label>
      </Win>
      <Win from={L2}>
        <Label x={960} y={140} center start={L2} size={72} weight={900}>Count the pairs that don't touch</Label>
        <Label x={960} y={240} center start={wf(scene, 1, 'then')} size={64} weight={800} color={PUR}>then × the swaps</Label>
        <Tok x={a[0]} y={470} color={TEAL} start={sw - 20} />
        <Tok x={b[0]} y={470} color={AMB} start={sw - 20} />
      </Win>
      <SignOff start={at(scene, 2, 0.1)} text="Seat three apart tonight!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-cora': Cora,
  'sol1-pairs': Pairs,
  'sol1-total': Total1,
  'sol2-sets': Sets,
  'sol2-total': Total2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): round table vs straight row, no counts, no choices.
const Scaled: React.FC<{ x: number; y: number; k: number; children: React.ReactNode }> = ({ x, y, k, children }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `scale(${k})`, transformOrigin: '0 0' }}>{children}</div>
);
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Circle', <span key="u" style={{ color: RED }}>or Line?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 640 }}>
      <Scaled x={170} y={0} k={0.55}>
        <Table cx={300} cy={300} s={0.8} />
      </Scaled>
      <div style={{ position: 'absolute', left: 175, top: 365, width: 330, textAlign: 'center', fontSize: 110, fontWeight: 900, color: PUR, lineHeight: 1 }}>vs</div>
      {[0, 1, 2].map((k) => <Tok key={k} x={20 + k * 76} y={420} color={TOK[k]} letter={k === 0 ? 'C' : undefined} size={72} start={-30} />)}
      <Scaled x={50} y={470} k={0.7}>
        <ChairRow x0={0} y={44} labels={labels(1, 8)} />
      </Scaled>
    </div>
  </ThumbFrame>
);

export type { Scene };
void clamp;
