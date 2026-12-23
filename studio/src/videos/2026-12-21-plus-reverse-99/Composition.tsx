import { Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { clamp, ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Confetti, Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-21-plus-reverse-99';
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
const GREY = '#a9afbf';

type Words = Record<string, [string, number][]>;
// words.json tokens with hyphens split into several tokens at the same frame ("ninety-nine" -> ninety, nine)
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.toLowerCase().split('-')) if (p) out.push([p, f]);
  return out;
};
const toks = (p: string) => p.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV, words.json). */
const wf = (s: Scene, i: number, phrase: string, skip = 0, off = 0, nth = 0) => {
  const ws = WS(s, i);
  const t = toks(phrase);
  let seen = 0;
  for (let k = 0; k + t.length <= ws.length; k++) {
    if (t.every((x, j) => ws[k + j][0] === x)) {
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
const oc = (s: string | number) => T`\textcolor{#21c45d}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const mc = (s: string | number) => T`\textcolor{#a9afbf}{${s}}`;
const ac = (s: string | number) => T`\textcolor{#f59f0a}{${s}}`;

// ---------- small building blocks ----------
type Part = [React.ReactNode, number] | [React.ReactNode, number, number];
/** One row of parts on a baseline; each part fades in at its own frame (a result shows only when said). Strings are KaTeX. A 3rd value fixes a part's width. */
const Seq: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; end?: number; gap?: number }> = ({
  x, y, parts, size = 60, center = false, end = INF, gap = 14,
}) => {
  const f = useCurrentFrame();
  const s0 = Math.min(...parts.map((p) => p[1]));
  if (f < s0 || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map((p, i) => {
        const [t, s, w] = p as [React.ReactNode, number, number | undefined];
        return (
          <span key={i} style={{ display: 'inline-block', width: w, textAlign: w ? 'center' : undefined, opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)` }}>
            {typeof t === 'string' ? <Tex tex={t} size={size} /> : t}
          </span>
        );
      })}
    </div>
  );
};
const Tx = (t: string, c: string = C.ink, sz = 52) => <span style={{ fontSize: sz, fontWeight: 800, color: c }}>{t}</span>;
const Pl = (t: string, c: string, sz = 50) => (
  <span style={{ display: 'inline-block', background: c, color: '#fff', borderRadius: 999, padding: '4px 28px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>
);
const PlSoft = (t: string, c: string, sz = 50) => (
  <span style={{ display: 'inline-block', background: '#fff', color: c, border: `4px solid ${c}`, borderRadius: 999, padding: '2px 26px', fontSize: sz, fontWeight: 900, whiteSpace: 'nowrap' }}>{t}</span>
);
const Struck: React.FC<{ at: number; children: React.ReactNode }> = ({ at: s, children }) => {
  const f = useCurrentFrame();
  return (
    <span style={{ position: 'relative', display: 'inline-block' }}>
      {children}
      <span style={{ position: 'absolute', left: -6, top: '52%', height: 9, borderRadius: 5, background: RED, width: `calc((100% + 12px) * ${ease(f, s, 12)})` }} />
    </span>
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

const Card: React.FC<{ x: number; y: number; w: number; h: number; start?: number; end?: number; color?: string }> = ({ x, y, w, h, start = 0, end = INF, color = RED }) => {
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

/** The answer box: empty (dashed) from `boxAt`, filled green with a pop at `fillAt`. */
const AnswerBox: React.FC<{ x: number; y: number; boxAt: number; fillAt: number; value: string; w?: number }> = ({ x, y, boxAt, fillAt, value, w = 260 }) => {
  const f = useCurrentFrame();
  if (f < boxAt) return null;
  const filled = f >= fillAt;
  const p = filled ? Math.min(1.12, pop(f, fillAt)) : ease(f, boxAt, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 110, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 84, fontWeight: 900,
      background: filled ? OK : '#fff', color: '#fff', border: filled ? 'none' : `6px dashed ${MET}`, transform: `scale(${p})`, boxShadow: filled ? '0 16px 40px rgba(33,196,93,0.35)' : 'none' }}>
      {filled ? value : ''}
    </div>
  );
};

// ---------- digit tiles ----------
const TW = 130, TH = 150, TG = 12, PX = 80;
const RW = 4 * TW + 3 * TG;
const colX = (c: number) => PX + c * (TW + TG);
const R2Y = TH + 16;
const TOTY = 2 * TH + 16 + 30;
const TOTH = 110;
const dcol = (k: number) => (k === 0 || k === 3 ? GRN : VIO);
const Tile: React.FC<{ x: number; y: number; s?: number; color: string; text: string; op?: number; ring?: string; ghost?: boolean }> = ({ x, y, s = 1, color, text, op = 1, ring, ghost = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
    transformOrigin: '0 0', transform: `scale(${s})`, opacity: op, background: ghost ? 'transparent' : `${color}28`, color, border: ghost ? `5px dashed ${GREY}` : `6px solid ${ring ?? color}`, boxShadow: ring ? `0 0 22px ${ring}` : 'none' }}>
    {ghost ? '' : text}
  </div>
);

/** A number over its reverse over the total. Tiles: outer pair green, middle pair violet (colours follow the digit). */
const TilePair: React.FC<{
  cx: number; y: number; scale?: number; digits?: string[]; digitAt?: number[]; start?: number; end?: number;
  flipAt?: number; flipDur?: number; totalBoxAt?: number; total?: React.ReactNode; totalAt?: number; totalColor?: string;
}> = ({ cx, y, scale = 1, digits = ['?', '?', '?', '?'], digitAt, start = 0, end = INF, flipAt = INF, flipDur = 36, totalBoxAt = INF, total, totalAt = INF, totalColor = C.ink }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const W = PX + RW;
  const txt = (k: number) => (digitAt && f < digitAt[k] ? '?' : digits[k]);
  const fp = Math.min(1, Math.max(0, (f - flipAt) / flipDur));
  const e = fp * fp * (3 - 2 * fp);
  const plusO = ease(f, flipAt + flipDur - 12, 10);
  return (
    <div style={{ position: 'absolute', left: cx - (W * scale) / 2, top: y, width: W, height: TOTY + TOTH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1, 2, 3].map((k) => (
        <Tile key={k} x={colX(k)} y={0} color={dcol(k)} text={txt(k)} op={digitAt ? 0.35 + 0.65 * ease(f, digitAt[k], 8) : 1} />
      ))}
      {f >= flipAt &&
        [0, 1, 2, 3].map((k) => {
          const dst = 3 - k;
          const x = colX(k) + (colX(dst) - colX(k)) * e;
          const yy = R2Y * e + (k < 2 ? -1 : 1) * Math.sin(Math.PI * fp) * 46;
          return <Tile key={k} x={x} y={yy} color={dcol(k)} text={txt(k)} />;
        })}
      <div style={{ position: 'absolute', left: 6, top: R2Y + 20, width: PX - 12, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.ink, opacity: plusO, lineHeight: 1 }}>+</div>
      <div style={{ position: 'absolute', left: PX, top: 2 * TH + 22, width: RW, height: 8, borderRadius: 4, background: C.ink, opacity: plusO }} />
      {f >= totalBoxAt && (
        <div style={{ position: 'absolute', left: PX, top: TOTY, width: RW, height: TOTH, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
          border: f >= totalAt ? `6px solid ${C.ink}` : `6px dashed ${MET}`, background: '#fff', color: totalColor, opacity: ease(f, totalBoxAt, 10) }}>
          {f >= totalAt ? total : '?'}
        </div>
      )}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const CHOICES = ['800', '890', '900', '999', '1000'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many {mk(m1, 'four-digit numbers with ones digit not 0')} have the property that {mk(m2, 'the number plus the number formed by reversing its digits')} is {mk(m3, 'a multiple of 99')}?
    </div>
  );
};
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; reds?: [number, number, number][]; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, reds = [], start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, whiteSpace: 'nowrap', opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 2 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        const red = reds.some(([k, s, e]) => k === i && f >= s && f < e);
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: red ? '0 0 26px rgba(239,67,67,0.6)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

const DivBadge: React.FC<{ x: number; y: number; start: number; text: string; size?: number; scale?: number }> = ({ x, y, start, text, size = 120, scale = 1 }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: '0 0', opacity: ease(f, start, 8), transform: `scale(${scale * (0.8 + 0.2 * Math.min(1.1, pop(f, start)))})`, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 44px', fontSize: size, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 8px 22px rgba(30,40,80,0.18)' }}>{text}</div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const call = wf(scene, 0, 'call');
  return (
    <>
      <TilePair cx={620} y={190} flipAt={wf(scene, 0, 'flips')} totalBoxAt={wf(scene, 0, 'adds')} />
      <DivBadge x={1180} y={290} start={wf(scene, 0, 'ninety nine')} text="÷ 99" />
      <Chip x={1450} y={560} center start={call} color={VIO} size={64}>
        Your count?<span style={{ display: 'inline-block', width: 6, height: 56, background: '#fff', opacity: Math.floor(f / 12) % 2 ? 0 : 1 }} />
      </Chip>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [
    wf(scene, 4, 'eight'), wf(scene, 4, 'eight', 0, 0, 1), wf(scene, 4, 'nine'), wf(scene, 4, 'nine', 0, 0, 1), wf(scene, 4, 'one'),
  ];
  return (
    <>
      <TilePair cx={620 - 330 * k} y={190 - 60 * k} scale={1 - 0.45 * k} flipAt={-100} totalBoxAt={-100} />
      <DivBadge x={1180 - 640 * k} y={290 - 120 * k} start={0} text="÷ 99" scale={1 - 0.5 * k} />
      <QCard y={400} w={1800} sz={50} m1={wf(scene, 1, 'four digit')} m2={wf(scene, 2, 'the number')} m3={wf(scene, 3, 'a multiple')} />
      <ChoiceRow x={120} y={690} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const dAt = wf(scene, 0, 'one', 0, 0, 1);
  const flip = wf(scene, 0, 'reversed');
  const sum = wf(scene, 1, 'four');
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={90} y={388} size={48} />
      <TilePair cx={620} y={490} scale={0.62} digits={['1', '2', '3', '3']} digitAt={[dAt, dAt + 9, dAt + 18, dAt + 27]} flipAt={flip} flipDur={34}
        totalBoxAt={flip + 30} total="4554" totalAt={sum} />
      <Seq x={1130} y={580} parts={[[T`4554 =`, wf(scene, 1, 'that\'s')], [T`99 \times`, wf(scene, 1, 'ninety')], [T`46`, wf(scene, 1, 'forty')]]} />
      <Chip x={1130} y={700} start={wf(scene, 1, 'so')} color={OK} size={52}>counts ✓</Chip>
    </>
  );
};
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={150} />
    <ChoiceRow x={60} y={500} size={48} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: place value ----------
const PCX = [330, 530, 730, 930];
const PTX = (c: number) => PCX[c] - TW / 2;
const PAY = 340, PBY = 600;
/** A tile that arcs from one slot to another between frames s and s+d. */
const Fly: React.FC<{ from: [number, number]; to: [number, number]; s: number; d?: number; color: string; text?: string; lift?: number }> = ({ from, to, s, d = 30, color, text = '?', lift = -50 }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const p = Math.min(1, (f - s) / d);
  const e = p * p * (3 - 2 * p);
  return <Tile x={from[0] + (to[0] - from[0]) * e} y={from[1] + (to[1] - from[1]) * e + Math.sin(Math.PI * p) * lift} color={color} text={text} />;
};
const WTag: React.FC<{ x: number; y: number; start: number; children: React.ReactNode; color?: string }> = ({ x, y, start, children, color = '#5b6477' }) => (
  <Label x={x} y={y} start={start} size={52} weight={900} color={color}>{children}</Label>
);
const Pairs: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const tripA = w(0, 'sent');
  const tripB = w(1, 'the last');
  const mid = w(2, 'middle', 0, 6);
  const L2 = at(scene, 2);
  const L1 = at(scene, 1);
  const ay = PAY + TH + 4;
  return (
    <>
      <Label x={60} y={PAY + 40} start={w(0, 'follow')} center={false} size={48} color={C.muted}>number</Label>
      <Label x={60} y={PBY + 40} start={w(0, 'follow')} center={false} size={48} color={C.muted}>reverse</Label>
      {[0, 1, 2, 3].map((c) => (
        <div key={c}>
          <Tile x={PTX(c)} y={PAY} color={dcol(c)} text="?" op={ease(f, w(0, 'follow'), 10)} />
          <Tile x={PTX(c)} y={PBY} color={dcol(c)} text="" ghost op={ease(f, w(0, 'follow'), 10)} />
        </div>
      ))}
      <Fly from={[PTX(0), PAY]} to={[PTX(3), PBY]} s={tripA} color={GRN} />
      <Fly from={[PTX(3), PAY]} to={[PTX(0), PBY]} s={tripB} color={GRN} />
      <Fly from={[PTX(1), PAY]} to={[PTX(2), PBY]} s={mid} color={VIO} lift={-40} />
      <Fly from={[PTX(2), PAY]} to={[PTX(1), PBY]} s={mid} color={VIO} lift={40} />
      {/* weights: above the number row, below the reverse row */}
      <WTag x={PCX[0]} y={PAY - 70} start={w(0, 'one')}>1000</WTag>
      <WTag x={PCX[3]} y={PBY + TH + 6} start={w(0, 'just')}>1</WTag>
      <WTag x={PCX[3]} y={PAY - 70} start={w(1, 'the last')}>1</WTag>
      <WTag x={PCX[0]} y={PBY + TH + 6} start={w(1, 'other')}>1000</WTag>
      <WTag x={PCX[1]} y={PAY - 70} start={w(2, 'hundred')}>100</WTag>
      <WTag x={PCX[1]} y={PBY + TH + 6} start={w(2, 'hundred')}>100</WTag>
      <WTag x={PCX[2]} y={PAY - 70} start={w(2, 'ten')}>10</WTag>
      <WTag x={PCX[2]} y={PBY + TH + 6} start={w(2, 'ten')}>10</WTag>
      {/* brackets between the two rows */}
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        <path d={`M ${PCX[0] + 30} ${ay} V ${ay + 40} H ${PCX[3] - 30} V ${PBY - 4}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" strokeDasharray={900} strokeDashoffset={900 * (1 - ease(f, w(1, 'together'), 24))} opacity={f >= w(1, 'together') ? (f >= tripB + 8 ? 0.4 : 1) : 0} />
        <path d={`M ${PCX[3] + 30} ${ay} V ${ay + 72} H ${PCX[0] - 30} V ${PBY - 4}`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" strokeDasharray={1000} strokeDashoffset={1000 * (1 - ease(f, tripB + 8, 28))} opacity={f >= tripB ? 1 : 0} />
      </svg>
      {/* equations */}
      <Seq x={1090} y={330} parts={[[T`1000 + 1 =`, w(1, 'together')], [gc('1001'), w(1, 'one')]]} />
      <Seq x={1090} y={440} parts={[[T`1 + 1000 =`, w(1, 'other')], [`${gc('1001')}`, w(1, 'way')]]} />
      <Label x={1090} y={570} start={w(2, 'each')} center={false} size={52} color={VIO}>each middle digit</Label>
      <Seq x={1090} y={650} parts={[[T`100 +`, w(2, 'one hundred')], [T`10 =`, w(2, 'ten')], [`${vcx('110')}`, w(2, 'that\'s', 0, 10)]]} />
      <div style={{ display: 'none' }}>{L1}{L2}</div>
    </>
  );
};
const vcx = (s: string) => T`\textcolor{#7b61ff}{${s}}`;

// ---------- solution 1: why 11 always divides ----------
const OUTER = (t: number) => Pl('outer sum', GRN, 50);
const MIDDLE = (t: number) => Pl('middle sum', VIO, 50);
void OUTER;
void MIDDLE;
const Eleven: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L4 = at(scene, 4);
  const L6 = at(scene, 6);
  const clr1 = w(4, 'we\'re'); // everything from L1..L3 goes when the 11 is taken out
  const outerC = [743, 210];
  const midC = [1370, 210];
  const T0 = 780, S = 0.65, TS = (TW + TG) * S;
  const tiles = [0, 1, 2, 3].map((k) => {
    const green = k === 0 || k === 3;
    const sl = green ? w(0, 'that\'s') : w(0, 'make');
    const p = Math.min(1, Math.max(0, (f - sl) / 20));
    const e = p * p * (3 - 2 * p);
    const tx = (green ? outerC[0] : midC[0]) - (TW * S) / 2;
    const ty = outerC[1] - (TH * S) / 2;
    const ring = green ? (f >= w(0, 'first') && f < sl ? AMB : undefined) : f >= w(0, 'the', 0, 0, 1) && f < sl ? AMB : undefined;
    return (
      <Tile key={k} x={T0 + k * TS + (tx - (T0 + k * TS)) * e} y={330 + (ty - 330) * e} s={S * (1 - 0.35 * e)} color={dcol(k)} text="?" op={ease(f, w(0, 'add'), 8) * (1 - ease(f, sl + 14, 6))} ring={ring} />
    );
  });
  return (
    <>
      <Win from={0} to={clr1 + 8}>
        {tiles}
        {/* the legend pills are the pills of the L1 row */}
        <Seq x={100} y={170} gap={14} parts={[
          [Tx('total =', C.ink, 60), w(1, 'weights'), 210],
          [T`1001 \times`, w(1, 'one'), 250],
          [Pl('outer sum', GRN), w(0, 'outer', 0, 8), 310],
          [T`+`, w(1, 'plus'), 60],
          [T`110 \times`, w(1, 'one', 0, 0, 2) , 200],
          [Pl('middle sum', VIO), w(0, 'middle', 0, 2, 1), 340],
        ]} />
        {/* L2: 1001 and 110 both hold an 11 */}
        <Seq x={100} y={330} parts={[[T`1001 =`, w(2, 'one')], [`${ac('11')} \\times`, w(2, 'eleven')], [T`91`, w(2, 'ninety')]]} />
        <Seq x={1000} y={330} parts={[[T`110 =`, w(2, 'one', 0, 0, 1)], [`${ac('11')} \\times`, w(2, 'eleven', 0, 0, 1)], [T`10`, w(2, 'ten', 0, 0, 1)]]} />
        {/* L3 */}
        <Seq x={100} y={480} parts={[[Tx('total =', C.ink, 60), w(3, 'so')], [`${ac('11')} \\times`, w(3, 'eleven')], [T`( \cdots )`, w(3, 'always')]]} />
        <Label x={820} y={485} start={w(3, 'always')} center={false} size={72} weight={900} color={OK}>ALWAYS</Label>
        <Seq x={100} y={610} parts={[[T`99 =`, w(3, 'ninety')], [T`9 \times`, w(3, 'nine')], [ac('11'), w(3, 'eleven', 0, 0, 1)],
          [<span key="t" style={{ fontSize: 72, fontWeight: 900, color: OK }}>✓</span>, w(3, 'eleven', 0, 8, 1)], [Pl('need a 9', AMB), w(3, 'a nine', 1)]]} />
      </Win>
      <Win from={clr1} to={INF}>
        {/* L4: what is left in the bracket */}
        <Seq x={100} y={170} parts={[[T`91 \times`, w(4, 'ninety')], [Pl('outer sum', GRN), w(4, 'outer')], [T`+ 10 \times`, w(4, 'ten')], [Pl('middle sum', VIO), w(4, 'middle')]]} />
        {/* L5 */}
        <Seq x={100} y={310} parts={[[T`91 =`, w(5, 'ninety')], [f >= w(5, 'the ninety', 1) ? mc('90') : '90', w(5, 'ninety', 0, 0, 1)], [T`+ 1`, w(5, 'plus')]]} />
        <Seq x={1000} y={310} parts={[[T`10 =`, w(5, 'ten')], [f >= w(5, 'ninety and nine', 2) ? mc('9') : '9', w(5, 'nine', 0, 0, 0)], [T`+ 1`, w(5, 'plus', 0, 0, 1)]]} />
        <Label x={100} y={415} start={w(5, 'multiples')} center={false} size={50} color={C.muted}>90: multiples of 9</Label>
        <Label x={1000} y={415} start={w(5, 'multiples')} center={false} size={50} color={C.muted}>9: multiples of 9</Label>
        {/* L6 */}
        <Seq x={100} y={520} parts={[[Pl('outer sum', GRN), w(6, 'digit')], [T`+`, w(6, 'digit')], [Pl('middle sum', VIO), w(6, 'digit')], [T`=`, w(6, 'total')], [Pl('digit total', AMB), w(6, 'total')]]} />
        <Seq x={100} y={620} parts={[[Tx('9 divides the total'), 0 + L6], [Tx('exactly when'), w(6, 'when')], [Tx('9 divides the digit total'), w(6, 'nine', 0, 0, 1)]]} />
        <Seq x={100} y={710} parts={[[Tx('9 divides the digit total'), w(6, 'so')], [Tx('exactly when'), w(6, 'when', 0, 0, 1)], [Tx('9 divides the number'), w(6, 'nine', 0, 0, 2)]]} />
      </Win>
      <div style={{ display: 'none' }}>{L4}</div>
    </>
  );
};

// ---------- solution 1: counting ----------
const Count: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 2), L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const fillAt = w(5, 'nine');
  const lineS = w(0, 'up', 0, -2);
  const p = ease(f, lineS, 22);
  const bracketAt = w(1, 'four');
  return (
    <>
      {/* number line: 1..999 | 1000..9999 (schematic, not to scale) */}
      <div style={{ position: 'absolute', left: 120, top: 231, width: 260 * p, height: 8, borderRadius: 4, background: MET }} />
      <div style={{ position: 'absolute', left: 440, top: 231, width: 1360 * p, height: 8, borderRadius: 4, background: MET }} />
      <div style={{ position: 'absolute', left: 1796, top: 217, width: 8, height: 36, borderRadius: 4, background: MET, opacity: p }} />
      <div style={{ position: 'absolute', left: 436, top: 217, width: 8, height: 36, borderRadius: 4, background: MET, opacity: p }} />
      <div style={{ position: 'absolute', left: 376, top: 217, width: 8, height: 36, borderRadius: 4, background: MET, opacity: p }} />
      <Label x={1800} y={256} start={w(0, 'nine')} size={50} weight={900} color={C.ink}>9999</Label>
      <Label x={380} y={256} start={w(1, 'nine')} size={50} weight={900} color={C.ink}>999</Label>
      <Label x={440} y={256} start={w(1, 'thousand')} center={false} size={50} weight={900} color={C.ink}>1000</Label>
      {f >= bracketAt && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <path d={`M 440 205 V 180 H ${440 + 1360 * ease(f, bracketAt, 22)} V 205`} fill="none" stroke={GRN} strokeWidth={8} strokeLinejoin="round" />
        </svg>
      )}
      <Label x={1120} y={118} start={bracketAt + 10} size={52} weight={900} color={GRN}>4 digits</Label>

      {/* L0-L1 (left column) */}
      <Win from={0} to={L3 + 4}>
        <Seq x={100} y={330} parts={[[T`9999`, w(0, 'nine')], [T`\to 1111`, w(0, 'one')], [Tx('multiples of'), w(0, 'multiples')], [T`9`, w(0, 'of nine', 1)]]} />
        <Seq x={100} y={425} parts={[[T`999`, w(1, 'nine')], [T`\to 111`, w(1, 'one')]]} />
        <Seq x={100} y={520} parts={[[T`1111 - 111 =`, w(1, 'so')], [oc('1000'), w(1, 'thousand')]]} />
        <Chip x={100} y={620} start={w(1, 'four')} color={GRN} soft size={50}>1000 four-digit multiples of 9</Chip>
      </Win>
      {/* L2 (right column) */}
      <Win from={0} to={L4}>
        {[0, 1, 2, 3].map((k) => (
          <Tile key={k} x={1000 + k * 92} y={330} s={0.6} color={k === 3 ? RED : MET} text={k === 3 ? '0' : '?'} op={k === 3 ? ease(f, w(2, 'zero'), 8) : ease(f, w(2, 'drop'), 8)} />
        ))}
        <Seq x={1000} y={450} parts={[[Tx('multiple of'), w(2, 'a multiple')], [T`9`, w(2, 'nine')], [Tx(', ends in'), w(2, 'ends')], [T`0`, w(2, 'zero', 0, 0, 1)]]} />
        <Seq x={1000} y={545} parts={[[T`\to`, w(2, 'is')], [Tx('multiple of'), w(2, 'multiple', 0, 0, 1)], [T`90`, w(2, 'ninety')]]} />
      </Win>
      {/* L3 (left column, stays) */}
      <Seq x={100} y={330} parts={[[T`9999 \div 90`, w(3, 'nine')], [T`\to 111`, w(3, 'one')]]} />
      <Seq x={100} y={425} parts={[[Tx('below'), w(3, 'below')], [T`1000`, w(3, 'one', 0, 0, 1)], [T`\to 11`, w(3, 'eleven', 0, 0, 1)]]} />
      <Seq x={100} y={520} parts={[[T`111 - 11 =`, w(3, 'so')], [rc('100'), w(3, 'one', 0, 0, 2)]]} />
      <Chip x={100} y={620} start={w(3, 'to', 0, 0, 1)} color={RED} size={50}>100 to drop</Chip>
      {/* L4 - L5 (right column) */}
      <Seq x={1000} y={455} parts={[[T`1000 -`, w(4, 'one')], [T`100 =`, w(4, 'one', 0, 0, 1)]]} />
      <AnswerBox x={1480} y={452} boxAt={w(4, 'leaves')} fillAt={fillAt} value="900" />
      <Confetti x={1610} y={500} start={fillAt} seed={7} />
      <ChoiceRow x={300} y={730} size={52} greenAt={fillAt} start={0} />
      <Chime start={end} />
      <div style={{ display: 'none' }}>{L2}{L4}</div>
    </>
  );
};

// ---------- solution 2: tests for 9 and 11 ----------
const SC = 0.75;
const SW = TW * SC, SH = TH * SC, SGAP = (TW + TG) * SC;
const LX0 = 277; // left panel tile x0
const RX0 = 1205; // right panel tile x0
const sc = (k: number) => (k === 0 || k === 3 ? GRN : VIO);
const SignAt: React.FC<{ x: number; y: number; s: number; plus: boolean; hot?: number }> = ({ x, y, s, plus, hot = INF }) => {
  const f = useCurrentFrame();
  if (f < s) return null;
  const h = f >= hot ? Math.sin(Math.PI * Math.min(1, (f - hot) / 22)) : 0;
  return (
    <div style={{ position: 'absolute', left: x - 40, top: y, width: 80, height: 60, textAlign: 'center', fontSize: 60, fontWeight: 900, lineHeight: '60px', color: plus ? OK : RED, opacity: ease(f, s, 8), borderRadius: 30, background: h > 0.02 ? `rgba(245,159,10,${0.35 * h})` : 'transparent', boxShadow: h > 0.02 ? `0 0 ${24 * h}px ${AMB}` : 'none', transform: `scale(${1 + 0.35 * h})` }}>
      {plus ? '+' : '−'}
    </div>
  );
};
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L5 = w(5, 'when', 0, 0, 1);
  const top = [1, 2, 3, 3], bot = [3, 3, 2, 1];
  const y1 = 232, y2 = 414;
  const tx = (k: number) => LX0 + k * SGAP + SW / 2;
  const signT = [w(1, 'alternate'), w(1, 'alternate', 0, 14), w(1, 'minus', 0, -2), w(1, 'across', 0, 4)];
  const revAt = w(1, 'reversing');
  const hot = [w(1, 'flips'), w(1, 'flips', 0, 11), w(1, 'every'), w(1, 'every', 0, 10)];
  const arrowS = w(2, 'opposite');
    return (
    <>
      <Win from={0} to={L5}>
        {/* panels */}
        <Card x={60} y={140} w={880} h={670} start={w(0, 'ninety')} color={GRN} />
        <Card x={980} y={140} w={880} h={670} start={w(0, 'ninety')} color={VIO} />
        <Label x={500} y={155} start={w(0, 'eleven')} size={58} weight={900} color={GRN}>test for 11</Label>
        <Label x={1420} y={155} start={w(0, 'nine')} size={58} weight={900} color={VIO}>test for 9</Label>
        <Seq x={1140} y={48} center parts={[[T`99 =`, w(0, 'ninety')], [T`9 \times`, w(0, 'nine')], [T`11`, w(0, 'eleven')]]} end={w(1, 'test')} />
        {/* left panel: the number, its signs, the reverse, its signs */}
        {top.map((d, k) => <Tile key={k} x={LX0 + k * SGAP} y={y1} s={SC} color={sc(k)} text={String(d)} op={ease(f, w(1, 'test'), 10)} />)}
        {top.map((_, k) => <SignAt key={k} x={tx(k)} y={y1 + SH + 4} s={signT[k]} plus={k % 2 === 1} hot={hot[k]} />)}
        {bot.map((d, k) => <Tile key={k} x={LX0 + k * SGAP} y={y2} s={SC} color={sc(3 - k)} text={String(d)} op={ease(f, revAt, 12)} />)}
        {bot.map((_, k) => <SignAt key={k} x={tx(k)} y={y2 + SH + 4} s={revAt + 14} plus={k % 2 === 1} hot={hot[3 - k]} />)}
        {/* L2: the two misses cancel */}
        <Label x={620} y={582} start={w(2, 'multiples')} size={50} color={C.muted}>multiple of 11</Label>
        <div style={{ position: 'absolute', left: 615, top: 658, width: 10, height: 88, borderRadius: 5, background: MET, opacity: ease(f, w(2, 'multiples'), 10), boxShadow: f >= w(2, 'cancel') ? `0 0 ${26 * Math.sin(Math.PI * Math.min(1, (f - w(2, 'cancel')) / 30))}px ${AMB}` : 'none' }} />
        {f >= arrowS && (
          <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
            <defs>
              <marker id="ar" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={OK} /></marker>
              <marker id="al" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={RED} /></marker>
            </defs>
            <line x1={620} y1={676} x2={620 + 170 * ease(f, arrowS, 14)} y2={676} stroke={OK} strokeWidth={12} strokeLinecap="round" markerEnd="url(#ar)" />
            {f >= w(2, 'amounts') && (
              <line x1={790} y1={702} x2={790 - 170 * ease(f, w(2, 'amounts'), 14)} y2={702} stroke={RED} strokeWidth={12} strokeLinecap="round" markerEnd="url(#al)" opacity={0.9} />
            )}
          </svg>
        )}
        <Label x={850} y={646} start={arrowS} center={false} size={56} weight={900} color={OK}>+</Label>
        <Label x={540} y={672} start={w(2, 'amounts')} center={false} size={56} weight={900} color={RED}>−</Label>
        <Label x={620} y={738} start={w(2, 'cancel')} size={48} weight={900} color={OK}>cancel!</Label>
        {/* right panel: the same remainder drops from both rows */}
        {top.map((d, k) => <Tile key={k} x={RX0 + k * SGAP} y={235} s={SC} color={sc(k)} text={String(d)} op={ease(f, w(3, 'test'), 10)} />)}
        {bot.map((d, k) => <Tile key={k} x={RX0 + k * SGAP} y={375} s={SC} color={sc(3 - k)} text={String(d)} op={ease(f, w(3, 'reverse'), 10)} />)}
        {[235, 375].map((yy, j) => {
          const s0 = w(3, 'remainder', 0, j === 0 ? 0 : 10);
          if (f < s0) return null;
          const pp = Math.min(1, (f - s0) / 16);
          const bounce = pp < 1 ? 0 : Math.sin(Math.min(1, (f - s0 - 16) / 12) * Math.PI) * -14;
          return (
            <div key={j} style={{ position: 'absolute', left: RX0 + 4 * SGAP + 30, top: yy + SH / 2 - 40 - (1 - pp * pp) * 150 + bounce, width: 80, height: 80, borderRadius: '50%', background: AMB, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, s0, 6), boxShadow: '0 6px 16px rgba(30,40,80,0.25)' }}>r</div>
          );
        })}
        <DivBadge x={1580} y={152} start={w(3, 'nine', 0, 0, 1)} text="÷ 9" size={56} />
        <Seq x={1010} y={520} parts={[[T`r + r`, w(4, 'remainders')]]} />
        <Seq x={1010} y={615} size={52} parts={[[Tx('multiple of 9 only when'), w(4, 'multiple')], [T`r = 0`, w(4, 'zero')]]} />
        <Seq x={1010} y={710} size={52} parts={[[T`\to`, w(4, 'same')], [Tx('same rule!', OK), w(4, 'same')]]} />
      </Win>
      <Win from={L5} to={INF}>
        <Card x={210} y={230} w={1500} h={470} start={L5} color={GRN} />
        <Label x={960} y={260} start={L5} size={64} weight={900} color={GRN}>When to pick it</Label>
        <Seq x={960} y={400} center parts={[[Tx('divisor', C.ink, 60), w(5, 'divisor')], [T`= 9 \times`, w(5, 'nine')], [T`11`, w(5, 'eleven')]]} />
        <Seq x={960} y={540} center parts={[[Tx('test each part alone', GRN, 60), w(5, 'test')]]} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const REDS: [number, number, number][] = [];
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const s1 = at(scene, 1) + 43, s2 = at(scene, 2) + 45, s3 = at(scene, 4) + 62;
  const reds: [number, number, number][] = [[4, 0, s1], [0, s1, s2], [1, s2, s3], [3, s3, INF]];
  const cy = 300;
  void REDS;
  void f;
  return (
    <>
      <ChoiceRow x={120} y={135} size={56} greenAt={0} reds={reds} />
      {/* 1000 */}
      <Card x={60} y={235} w={1800} h={560} end={s1} />
      <Seq x={120} y={cy} end={s1} parts={[[Tx('forgot:', RED, 56), w(0, 'forgets')], [Tx('ones digit not'), w(0, 'numbers')], [T`0`, w(0, 'zero')]]} />
      <Seq x={120} y={cy + 130} end={s1} parts={[[T`1000`, w(0, 'one')], [Tx('four-digit multiples of'), w(0, 'four digit')], [T`9`, w(0, 'of nine', 1)]]} />
      {/* 800 */}
      <Card x={60} y={235} w={1800} h={560} start={s1} end={s2} />
      <Seq x={120} y={cy} end={s2} parts={[[T`1000 - 100`, w(1, 'cut')], [<span key="s" style={{ display: 'inline-block', padding: '0 14px', borderRadius: 999, border: `6px solid ${f >= w(1, 'same') ? RED : 'transparent'}` }}><Tex tex={T`- 100`} size={60} /></span>, w(1, 'out')], [T`= 800`, w(1, 'twice', 0, 8)]]} />
      <Label x={260} y={cy + 130} start={w(1, 'both')} end={s2} center={false} size={56} color={RED}>↑ same 100 numbers</Label>
      {/* 890 */}
      <Card x={60} y={235} w={1800} h={560} start={s2} end={s3} />
      <Seq x={120} y={cy - 20} end={s3} parts={[[T`900 -`, w(2, 'threw')], [T`10`, w(2, 'ten')], [T`= 890`, w(2, 'palindromes')]]} />
      {[0, 1, 2, 3].map((k) => (
        <Tile key={k} x={120 + k * 92} y={cy + 110} s={0.6} color={MET} text={['9', '0', '0', '9'][k]} op={ease(f, w(2, 'nine'), 8) * (f >= s2 && f < s3 ? 1 : 0)} />
      ))}
      {f >= w(2, 'nine') && f < s3 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <path d={`M ${120 + 39} ${cy + 100} q ${138} -56 ${276} 0`} fill="none" stroke={VIO} strokeWidth={6} markerStart="url(#pa)" markerEnd="url(#pa)" />
          <path d={`M ${120 + 131} ${cy + 100} q ${46} -34 ${92} 0`} fill="none" stroke={VIO} strokeWidth={6} markerStart="url(#pa)" markerEnd="url(#pa)" />
          <defs><marker id="pa" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><circle cx="3" cy="3" r="3" fill={VIO} /></marker></defs>
        </svg>
      )}
      <Label x={520} y={cy + 135} start={w(2, 'palindromes')} end={s3} center={false} size={52} color={VIO}>palindrome</Label>
      <Seq x={120} y={cy + 255} end={s3} parts={[[T`9009 +`, w(3, 'nine')], [T`9009 =`, w(3, 'itself')], [T`99 \times`, w(3, 'ninety')], [T`182`, w(3, 'one')], [Pl('counts', OK, 50), w(3, 'eighty', 0, 12)]]} />
      {/* 999 */}
      <Card x={60} y={235} w={1800} h={560} start={s3} />
      <Seq x={120} y={cy} parts={[[T`(`, w(4, 'gap')], [T`9999`, w(4, 'nine', 0, 0, 2)], [T`- 1008 )`, w(4, 'eight')], [T`\div 9`, w(4, 'by')], [T`= 999`, w(4, 'by', 0, 12)]]} />
      <Seq x={120} y={cy + 130} parts={[[Pl('+ 1 for the first number', RED, 50), w(5, 'first')]]} />
      <Seq x={120} y={cy + 240} parts={[[Pl('numbers ending in 0 still in', RED, 50), w(5, 'zero')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => {
  const q = wf(scene, 1, 'thirty');
  return (
    <>
      <TilePair cx={500} y={150} scale={0.8} flipAt={wf(scene, 0, 'ones')} flipDur={30} totalBoxAt={wf(scene, 0, 'added')} />
      <Chip x={1000} y={200} start={wf(scene, 0, 'four digit')} color={GRN} soft size={52}>4-digit number</Chip>
      <Chip x={1000} y={310} start={wf(scene, 0, 'zero')} color={VIO} soft size={52}>ones digit not 0</Chip>
      <Chip x={1000} y={420} start={wf(scene, 0, 'added')} color={GRN} size={52}>+ its reverse</Chip>
      <Seq x={120} y={630} parts={[[Tx('How many totals are multiples of', C.ink, 56), wf(scene, 1, 'how')], [T`33`, q]]} />
      <DivBadge x={1280} y={600} start={q} text="÷ 33" size={96} />
    </>
  );
};
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A four-digit number with ones digit not 0, plus its reverse. For how many numbers is the total a multiple of 33?
    </div>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 5);
  const fillAt = w(5, 'two');
  return (
    <>
      <Seq x={100} y={160} parts={[[T`33 =`, w(0, 'thirty')], [T`3 \times`, w(0, 'three')], [ac('11'), w(0, 'eleven')], [<span key="t" style={{ fontSize: 72, fontWeight: 900, color: OK }}>✓</span>, w(0, 'always', 0, 0)], [Tx('always', OK), w(0, 'always')], [Pl('need a 3', AMB), w(0, 'a three', 1)]]} />
      <Seq x={100} y={270} parts={[[Tx('the number is a multiple of'), w(1, 'number')], [T`3`, w(1, 'three', 0, 0, 1)]]} />
      <Seq x={100} y={385} parts={[[T`3333 -`, w(2, 'three', 0, 0, 1)], [T`333 =`, w(2, 'minus')], [oc('3000'), w(2, 'that\'s')]]} />
      <Seq x={100} y={495} parts={[[Tx('ends in 0'), w(3, 'ending')], [T`\to`, w(3, 'a')], [Tx('multiple of'), w(3, 'multiple')], [T`30`, w(3, 'thirty')]]} />
      <Seq x={100} y={600} parts={[[T`333 - 33 =`, w(3, 'minus')], [rc('300'), w(3, 'so')]]} />
      <Seq x={100} y={730} parts={[[T`3000 -`, w(4, 'three')], [T`300 =`, w(4, 'three', 0, 0, 1)]]} />
      <AnswerBox x={600} y={715} boxAt={w(4, 'leaves')} fillAt={fillAt} value="2700" w={320} />
      <Confetti x={760} y={760} start={fillAt} seed={11} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const so = at(scene, 2, 0.1);
  const clr = so - 6;
  return (
    <>
      <Win from={0} to={clr}>
        <TilePair cx={480} y={150} scale={0.75} flipAt={w(0, 'reverse', 0, -20)} totalBoxAt={w(0, 'always', 0, -20)} total={<Tex tex={ac('11') + T`\times \cdots`} size={70} />} totalAt={w(0, 'eleven')} />
        <Label x={960} y={150} start={0} center={false} size={56} weight={900} color={GRN}>The big idea</Label>
        <Seq x={960} y={240} size={56} parts={[[Tx('4-digit number', C.ink, 54), w(0, 'four digit')]]} />
        <Seq x={960} y={330} size={56} parts={[[Tx('+ its reverse', C.ink, 54), w(0, 'plus')]]} />
        <Seq x={960} y={420} size={56} parts={[[Tx('= always a multiple of', C.ink, 54), w(0, 'always')], [T`11`, w(0, 'eleven')]]} />
        <Seq x={100} y={640} parts={[[T`99 =`, w(1, 'ninety')], [T`9 \times`, w(1, 'nine', 0, 0, 1)], [mc('11'), w(1, 'nine', 0, 0, 1)]]} />
        <Seq x={100} y={740} parts={[[Tx('only the test for'), w(1, 'test')], [T`9`, w(1, 'nine', 0, 0, 2)], [Tx('is left: is the number a multiple of'), w(1, 'checks')], [T`9`, w(1, 'itself')]]} />
      </Win>
      <SignOff start={so} text="Enjoy the flip side!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-pairs': Pairs,
  'sol1-eleven': Eleven,
  'sol1-count': Count,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`, render.sh -> poster.jpg): a number over its flipped copy, "+", total "?" and "÷ 99". No answer, no choices.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['How Many', <span key="u" style={{ color: RED }}>Pass?</span>]}>
    <div style={{ position: 'relative', top: -30, width: 660, height: 600 }}>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 90 + k * 100, top: 20, width: 92, height: 112, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${dcol(k)}`, background: `${dcol(k)}28`, color: dcol(k), fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      <svg width={420} height={90} viewBox="0 0 420 90" style={{ position: 'absolute', left: 90, top: 130 }}>
        <path d="M 60 6 C 60 80 360 80 360 6" fill="none" stroke={AMB} strokeWidth={10} strokeLinecap="round" />
        <path d="M 360 6 C 360 80 60 80 60 6" fill="none" stroke={AMB} strokeWidth={0} />
        <path d="M 340 40 L 362 8 L 372 48 z" fill={AMB} />
      </svg>
      {[0, 1, 2, 3].map((k) => (
        <div key={k} style={{ position: 'absolute', left: 90 + k * 100, top: 225, width: 92, height: 112, boxSizing: 'border-box', borderRadius: 18, border: `6px solid ${dcol(k)}`, background: `${dcol(k)}28`, color: dcol(k), fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      ))}
      <div style={{ position: 'absolute', left: 14, top: 235, fontSize: 90, fontWeight: 900 }}>+</div>
      <div style={{ position: 'absolute', left: 90, top: 355, width: 392, height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: 90, top: 380, width: 392, height: 104, boxSizing: 'border-box', borderRadius: 20, border: `6px dashed ${MET}`, background: '#fff', fontSize: 76, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
      <div style={{ position: 'absolute', left: 150, top: 500, background: AMB, color: '#fff', borderRadius: 999, padding: '4px 48px', fontSize: 100, fontWeight: 900, boxShadow: '0 6px 16px rgba(30,40,80,0.2)', transform: 'rotate(-4deg) scale(0.9)' }}>÷ 99</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void Struck;
void clamp;
