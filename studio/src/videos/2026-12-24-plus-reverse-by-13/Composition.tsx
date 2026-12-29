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

export const SLUG = '2026-12-24-plus-reverse-by-13';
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
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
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

// ---------- two-digit tiles ----------
const TW = 130, TH = 150, TG = 12, PX = 80;
const DW = 2 * TW + TG;
const DWID = PX + DW;
const R2Y = TH + 16;
const TOTY = 2 * TH + 16 + 30;
const TOTH = 110;
const dcol = (k: number) => (k === 0 ? GRN : VIO);
const colX = (c: number) => PX + c * (TW + TG);
/** x centre of tile column c of a Duo placed at cx with scale s */
const duoCol = (cx: number, s: number, c: number) => cx - (DWID * s) / 2 + (colX(c) + TW / 2) * s;
const Tile: React.FC<{ x: number; y: number; s?: number; color: string; text: string; op?: number; ghost?: boolean }> = ({ x, y, s = 1, color, text, op = 1, ghost = false }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: TW, height: TH, boxSizing: 'border-box', borderRadius: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
    transformOrigin: '0 0', transform: `scale(${s})`, opacity: op, background: ghost ? 'transparent' : `${color}28`, color, border: ghost ? `5px dashed ${GREY}` : `6px solid ${color}` }}>
    {ghost ? '' : text}
  </div>
);

/** A two-digit number (tens green, ones violet) over its reverse over the total. */
const Duo: React.FC<{
  cx: number; y: number; scale?: number; digits?: [string, string]; digitAt?: number; start?: number; end?: number;
  flipAt?: number; flipDur?: number; totalBoxAt?: number; total?: React.ReactNode; totalAt?: number;
}> = ({ cx, y, scale = 1, digits = ['?', '?'], digitAt = -1, start = 0, end = INF, flipAt = INF, flipDur = 36, totalBoxAt = INF, total, totalAt = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const txt = (k: number) => (f < digitAt ? '?' : digits[k]);
  const fp = Math.min(1, Math.max(0, (f - flipAt) / flipDur));
  const e = fp * fp * (3 - 2 * fp);
  const plusO = ease(f, flipAt + flipDur - 12, 10);
  return (
    <div style={{ position: 'absolute', left: cx - (DWID * scale) / 2, top: y, width: DWID, height: TOTY + TOTH, transformOrigin: '0 0', transform: `scale(${scale})`, opacity: ease(f, start, 8) * (1 - ease(f, end - 7, 7)) }}>
      {[0, 1].map((k) => <Tile key={k} x={colX(k)} y={0} color={dcol(k)} text={txt(k)} />)}
      {f >= flipAt &&
        [0, 1].map((k) => {
          const x = colX(k) + (colX(1 - k) - colX(k)) * e;
          const yy = R2Y * e + (k === 0 ? -1 : 1) * Math.sin(Math.PI * fp) * 46;
          return <Tile key={k} x={x} y={yy} color={dcol(k)} text={txt(k)} />;
        })}
      <div style={{ position: 'absolute', left: 6, top: R2Y + 20, width: PX - 12, textAlign: 'center', fontSize: 100, fontWeight: 900, color: C.ink, opacity: plusO, lineHeight: 1 }}>+</div>
      <div style={{ position: 'absolute', left: PX, top: 2 * TH + 22, width: DW, height: 8, borderRadius: 4, background: C.ink, opacity: plusO }} />
      {f >= totalBoxAt && (
        <div style={{ position: 'absolute', left: PX, top: TOTY, width: DW, height: TOTH, boxSizing: 'border-box', borderRadius: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 96, fontWeight: 900,
          border: f >= totalAt ? `6px solid ${C.ink}` : `6px dashed ${MET}`, background: '#fff', color: C.ink, opacity: ease(f, totalBoxAt, 10) }}>
          {f >= totalAt ? total : '?'}
        </div>
      )}
    </div>
  );
};

// ---------- question card and the five value chips ----------
const CHOICES = ['4', '5', '6', '7', '8'];
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}><span style={{ fontWeight: 700 }}>{children}</span></Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      For how many {mk(m1, 'two-digit numbers')} is {mk(m2, 'the number plus the number formed by reversing its digits')} {mk(m3, 'a multiple of 13')}?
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
          <div key={i} style={{ position: 'relative', background: green ? OK : red ? RED : C.card, color: green || red ? '#fff' : C.ink, border: `4px solid ${green ? OK : red ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 36px', fontSize: size, fontWeight: 800, boxShadow: red ? '0 0 26px rgba(239,67,67,0.6)' : '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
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

/** Number line 1..18 (x = 140 + 48 (v-1)), marks light up at their frame; `far` is a dashed stretch out to a value that is out of reach. */
const NLX = (v: number) => 140 + (v - 1) * 48;
const NumLine: React.FC<{ y: number; start: number; at18: number; marks?: { v: number; at: number; color: string }[]; far?: { v: number; at: number } }> = ({ y, start, at18, marks = [], far }) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const o = ease(f, start, 10);
  const lab = (x: number, t: string, c: string, op: number) => (
    <div style={{ position: 'absolute', left: x, top: y + 24, transform: 'translateX(-50%)', fontSize: 52, fontWeight: 900, color: c, opacity: op, whiteSpace: 'nowrap' }}>{t}</div>
  );
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', opacity: o }}>
        <line x1={NLX(1)} y1={y} x2={NLX(18)} y2={y} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />
        {Array.from({ length: 18 }, (_, i) => <line key={i} x1={NLX(i + 1)} y1={y - 10} x2={NLX(i + 1)} y2={y + 10} stroke={C.ink} strokeWidth={4} />)}
        {far && f >= far.at && <line x1={NLX(18)} y1={y} x2={NLX(18) + (NLX(far.v) - NLX(18)) * ease(f, far.at, 20)} y2={y} stroke={GREY} strokeWidth={8} strokeDasharray="14 12" />}
        {marks.map((m) => f >= m.at && <circle key={m.v} cx={NLX(m.v)} cy={y} r={22 * Math.min(1.15, pop(f, m.at))} fill="none" stroke={m.color} strokeWidth={8} style={{ filter: `drop-shadow(0 0 10px ${m.color})` }} />)}
        {far && f >= far.at + 14 && <circle cx={NLX(far.v)} cy={y} r={20} fill={RED} />}
      </svg>
      {lab(NLX(1), '1', C.ink, o)}
      {lab(NLX(18), '18', C.ink, ease(f, at18, 8))}
      {marks.map((m) => lab(NLX(m.v), String(m.v), m.color, ease(f, m.at, 8)))}
      {far && lab(NLX(far.v), `${far.v} out of reach`, RED, ease(f, far.at + 14, 8))}
    </>
  );
};

// ---------- intro ----------
const Cake: React.FC<{ x: number; y: number; start: number }> = ({ x, y, start }) => {
  const f = useCurrentFrame();
  const o = ease(f, start, 10);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 520, height: 400, opacity: o }}>
      <svg width={520} height={400} style={{ position: 'absolute', left: 0, top: 0 }}>
        <rect x={20} y={250} width={480} height={130} rx={26} fill="#ffd7e6" stroke="#e58fb0" strokeWidth={6} />
        <rect x={90} y={160} width={340} height={100} rx={24} fill="#fff0b8" stroke="#e5c25a" strokeWidth={6} />
        <rect x={0} y={376} width={520} height={20} rx={10} fill={GREY} />
        {[0, 1].map((k) => <ellipse key={k} cx={(k === 0 ? 192 : 328)} cy={30 + Math.sin(f / 5 + k * 2) * 2} rx={11} ry={18} fill={AMB} />)}
      </svg>
      {[0, 1].map((k) => <Tile key={k} x={(k === 0 ? 138 : 274)} y={50} s={0.9} color={dcol(k)} text="?" />)}
    </div>
  );
};
const Intro: SceneComponent = ({ scene }) => (
  <>
    <Cake x={110} y={310} start={wf(scene, 0, 'take')} />
    <Label x={370} y={730} start={wf(scene, 0, 'age')} size={56} weight={900} color={C.muted}>{'grandma\'s age'}</Label>
    <Duo cx={1300} y={170} scale={0.9} start={wf(scene, 0, 'add')} flipAt={wf(scene, 0, 'reverse')} totalBoxAt={wf(scene, 0, 'does')} />
    <DivBadge x={1170} y={650} start={wf(scene, 0, 'thirteen')} text="÷ 13" size={100} />
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const pulses = [wf(scene, 3, 'four'), wf(scene, 3, 'five'), wf(scene, 3, 'six'), wf(scene, 3, 'seven'), wf(scene, 3, 'eight')];
  return (
    <>
      <Duo cx={780} y={125} scale={0.55} flipAt={wf(scene, 1, 'reversing')} flipDur={30} totalBoxAt={wf(scene, 1, 'reversing', 0, 24)} />
      <DivBadge x={980} y={200} start={wf(scene, 2, 'thirteen')} text="÷ 13" size={80} />
      <QCard y={400} w={1800} sz={50} m1={wf(scene, 2, 'two digit')} m2={wf(scene, 1, 'reversing')} m3={wf(scene, 2, 'multiple')} />
      <ChoiceRow x={120} y={690} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const nx = (v: number) => 1180 + ((v - 91) / 13) * 640; // 91..104 across the line
  const ln = ease(f, w(1, 'ninety one'), 14);
  return (
    <>
      <QCard w={1800} sz={48} y={130} />
      <ChoiceRow x={90} y={388} size={48} />
      <Duo cx={890} y={400} scale={0.62} digits={['4', '5']} digitAt={w(0, 'forty five')} flipAt={w(0, 'reversed')} flipDur={34} totalBoxAt={w(0, 'reversed', 0, 30)} total="99" totalAt={w(0, 'ninety nine')} />
      <Seq x={1130} y={385} parts={[[T`7 \times 13 =`, w(1, 'seven')], [T`91`, w(1, 'ninety one')]]} />
      <Seq x={1130} y={470} parts={[[T`8 \times 13 =`, w(1, 'eight')], [T`104`, w(1, 'one hundred four')]]} />
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
        {ln > 0 && <line x1={nx(91)} y1={585} x2={nx(91) + (nx(104) - nx(91)) * ln} y2={585} stroke={C.ink} strokeWidth={8} strokeLinecap="round" />}
        {f >= w(1, 'ninety one') && <line x1={nx(91)} y1={569} x2={nx(91)} y2={601} stroke={C.ink} strokeWidth={6} />}
        {f >= w(1, 'one hundred four') && <line x1={nx(104)} y1={569} x2={nx(104)} y2={601} stroke={C.ink} strokeWidth={6} />}
        {f >= w(1, 'so') && <circle cx={nx(99)} cy={585} r={16} fill={RED} />}
      </svg>
      <Label x={nx(91)} y={611} start={w(1, 'ninety one')} size={52} weight={900} color={C.ink}>91</Label>
      <Label x={nx(104)} y={611} start={w(1, 'one hundred four')} size={52} weight={900} color={C.ink}>104</Label>
      <Label x={nx(99)} y={611} start={w(1, 'so')} size={52} weight={900} color={RED}>99</Label>
      <Chip x={1130} y={705} start={w(1, 'so', 0, 20)} color={RED} size={52}>{'45 doesn\'t count ✗'}</Chip>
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
const Eleven: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const S = 0.8, CX = 420, Y0 = 250;
  const x0 = duoCol(CX, S, 0), x1 = duoCol(CX, S, 1);
  const below = Y0 + (R2Y + TH) * S + 8;
  const above = Y0 - 66;
  const W = (x: number, y: number, start: number, t: string, c: string) => <Label x={x} y={y} start={start} size={52} weight={900} color={c}>{t}</Label>;
  return (
    <>
      <Duo cx={CX} y={Y0} scale={S} digits={['4', '5']} digitAt={w(3, 'forty five')} flipAt={w(0, 'once')} flipDur={30} />
      {W(x0, above, w(0, 'ten'), '×10', GRN)}
      {W(x1, below, w(0, 'once'), '×1', GRN)}
      {W(x1, above, w(1, 'once'), '×1', VIO)}
      {W(x0, below, w(1, 'ten'), '×10', VIO)}
      <Seq x={840} y={160} parts={[[Tx('tens digit:', GRN), w(0, 'tens')], [gc('10'), w(0, 'ten')], [gc('{}+ 1 ='), w(0, 'once')], [gc('11'), w(0, 'eleven')]]} />
      <Seq x={840} y={250} parts={[[Tx('ones digit:', VIO), w(1, 'ones')], [vc('1'), w(1, 'once')], [vc('{}+ 10 ='), w(1, 'ten')], [vc('11'), w(1, 'eleven')]]} />
      <Seq x={840} y={375} parts={[[Tx('sum ='), w(2, 'sum')], [gc(T`11 \times \text{tens}`), w(2, 'sum', 0, 8)], [vc(T`{}+ 11 \times \text{ones}`), w(2, 'sum', 0, 16)]]} />
      <Seq x={840} y={470} parts={[[Tx('sum ='), w(2, 'eleven')], [T`11 \times{}`, w(2, 'eleven')], [Pl('digit total', AMB), w(2, 'digit')]]} />
      <Label x={840} y={565} start={w(2, 'added')} center={false} size={48} color={C.muted}>digit total = tens + ones</Label>
      <Seq x={840} y={660} parts={[[T`4 + 5 =`, w(3, 'four')], [T`9`, w(3, 'nine')]]} />
      <Seq x={840} y={745} parts={[[T`11 \times 9 =`, w(3, 'eleven')], [oc('99'), w(3, 'ninety nine')]]} />
    </>
  );
};

const Thirteen: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const dn = w(1, 'doesn\'t');
  const arr = w(1, 'must');
  return (
    <>
      <Seq x={200} y={170} parts={[[f >= dn ? mc('11') + T` \times{}` : T`11 \times{}`, w(0, 'eleven'), 150], [Pl('digit total', AMB), w(0, 'digit'), 380]]} />
      <DivBadge x={1000} y={160} start={w(0, 'thirteen')} text="÷ 13" size={80} />
      {f >= arr && (
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }}>
          <defs><marker id="th" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill={AMB} /></marker></defs>
          <line x1={985} y1={210} x2={985 - 215 * ease(f, arr, 16)} y2={210} stroke={AMB} strokeWidth={10} strokeLinecap="round" markerEnd="url(#th)" />
        </svg>
      )}
      <Seq x={100} y={330} parts={[[Tx('13 is prime,'), w(1, 'prime')], [Tx('doesn\'t divide 11'), dn]]} />
      <Seq x={100} y={430} parts={[[T`9 + 9 =`, w(2, 'nine')], [T`18`, w(2, 'eighteen')]]} />
      <NumLine y={590} start={w(2, 'biggest')} at18={w(2, 'eighteen')} far={{ v: 26, at: w(2, 'twenty six') }} marks={[{ v: 13, at: w(3, 'thirteen'), color: GRN }]} />
      <Seq x={100} y={730} parts={[[Tx('the digits add to'), w(3, 'digits')], [T`13`, w(3, 'thirteen')]]} />
    </>
  );
};

const NUMS = [49, 58, 67, 76, 85, 94];
const NAMES = ['forty nine', 'fifty eight', 'sixty seven', 'seventy six', 'eighty five', 'ninety four'];
const List: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const six = w(3, 'six');
  return (
    <>
      <Seq x={100} y={150} parts={[[T`3`, w(0, 'three')], [T`+`, w(0, 'ten', 0, -4)], [<Struck key="s" at={w(0, 'so')}><Tex tex="10" size={60} /></Struck>, w(0, 'ten')], [T`= 13`, w(0, 'ten', 0, 8)], [Pl('not a digit', RED), w(0, 'ten', 0, 16)]]} />
      <Seq x={1180} y={150} parts={[[Pl('start at 4', GRN), w(0, 'four')]]} />
      {NUMS.map((n, i) => (
        <Chip key={n} x={120 + (i % 3) * 520} y={290 + Math.floor(i / 3) * 130} start={w(1, NAMES[i])} color={i % 2 ? VIO : GRN} soft size={64}>
          {n}<span style={{ fontSize: 48, color: C.muted, fontWeight: 800 }}>{`${Math.floor(n / 10)} + ${n % 10}`}</span>
        </Chip>
      ))}
      <Seq x={120} y={570} parts={[[Pl('tens digit 9: the last', AMB), w(2, 'nine')]]} />
      <Seq x={1000} y={570} parts={[[Pl('6 numbers', OK, 56), six]]} />
      <ChoiceRow x={120} y={720} size={60} start={six} greenAt={w(3, 'c')} />
      <Confetti x={1200} y={600} start={six} seed={5} />
      <Chime start={lineEnd(scene, 3)} />
    </>
  );
};

// ---------- solution 2 ----------
const Sol2: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 3), L5 = at(scene, 5), L6 = at(scene, 6);
  const cxs = [560, 690, 820];
  const o3 = (s: number) => ease(f, s, 10);
  const ones = w(3, 'ones');
  const pairTop = [4, 5, 6, 7, 8, 9];
  const k0 = w(5, 'four'), k1 = w(5, 'each');
  return (
    <>
      <Win from={0} to={L3}>
        <Seq x={100} y={170} parts={[[Tx('The sum is a multiple of'), w(0, 'sum')], [Pl('11', GRN), w(0, 'eleven')], [Pl('13', VIO), w(0, 'thirteen')]]} />
        <Seq x={100} y={290} parts={[[T`11 \times{}`, w(1, 'eleven', 0, 0, 1)], [T`13 =`, w(1, 'thirteen', 0, 0, 1)], [T`143`, w(1, 'one hundred forty three')]]} />
        <Seq x={100} y={410} parts={[[T`99 + 99 =`, w(2, 'ninety nine')], [T`198`, w(2, 'one hundred ninety eight')]]} />
        <Seq x={100} y={530} parts={[[Pl('only 143 fits', OK, 56), w(2, 'only')]]} />
      </Win>
      <Win from={L3} to={L5}>
        <Label x={480} y={230} start={L3} size={90} weight={900} color={C.ink} center={false}>+</Label>
        {[1, 2].map((c) => <Tile key={`a${c}`} x={cxs[c]} y={190} s={0.8} color={dcol(c - 1)} text="?" op={o3(L3)} />)}
        {[1, 2].map((c) => <Tile key={`b${c}`} x={cxs[c]} y={330} s={0.8} color={dcol(2 - c)} text="?" op={o3(L3)} />)}
        <div style={{ position: 'absolute', left: 540, top: 462, width: 400, height: 8, borderRadius: 4, background: C.ink, opacity: o3(L3) }} />
        {['1', '4', '3'].map((d, c) => <Tile key={`r${c}`} x={cxs[c]} y={490} s={0.8} color="#5b6477" text={d} op={o3(L3)} />)}
        {f >= ones && <div style={{ position: 'absolute', left: 806, top: 172, width: 130, height: 450, boxSizing: 'border-box', border: `6px solid ${AMB}`, borderRadius: 22, opacity: ease(f, ones, 10), boxShadow: `0 0 18px ${AMB}` }} />}
        <Seq x={1100} y={260} parts={[[Tx('ones column must end in'), w(3, 'must')], [T`3`, w(3, 'three')]]} />
        <Seq x={1100} y={420} parts={[[T`11 \times 3 =`, w(4, 'three')], [T`33`, w(4, 'thirty three')], [Pl('not 143', RED), w(4, 'thirty three', 0, 14)]]} />
        <Seq x={1100} y={550} parts={[[Pl('digit total 13', OK), w(4, 'thirteen')]]} />
      </Win>
      <Win from={L5} to={L6}>
        <Label x={100} y={225} start={L5} center={false} size={52} weight={900} color={VIO}>ones</Label>
        <Label x={100} y={355} start={L5} center={false} size={52} weight={900} color={GRN}>tens</Label>
        {pairTop.map((d, i) => (
          <div key={i}>
            <Tile x={330 + i * 130} y={200} s={0.7} color={VIO} text={String(d)} op={ease(f, k0 + i * 4, 8)} />
            <Tile x={330 + i * 130} y={330} s={0.7} color={GRN} text={String(13 - d)} op={ease(f, k1 + i * 5, 8)} />
          </div>
        ))}
        <Seq x={330} y={470} parts={[[Pl('6 numbers', OK, 56), w(5, 'six')]]} />
      </Win>
      <Win from={L6}>
        <Card x={210} y={230} w={1500} h={470} start={L6} color={GRN} />
        <Label x={960} y={260} start={L6} size={64} weight={900} color={GRN}>When to pick it</Label>
        <Seq x={960} y={400} center parts={[[Tx('only one sum can fit', C.ink, 60), w(6, 'only')]]} />
        <Seq x={960} y={540} center parts={[[Tx('here: just', C.ink, 60), w(6, 'one', 0, 0, 1)], [T`143`, w(6, 'one', 0, 0, 1)]]} />
      </Win>
    </>
  );
};

// ---------- common traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  // each card stays until the next choice's number is said, so its last result can be read
  const s1 = w(1, 'five'), s2 = w(2, 'seven'), s4 = w(4, 'eight');
  const reds: [number, number, number][] = [[0, 0, s1], [1, s1, s2], [3, s2, s4], [4, s4, INF]];
  const cy = 315;
  const run = (arr: (string | number)[], i0: number, from: number, step: number, y: number, x0: number, dx: number, end: number, color: (i: number) => string = () => C.ink) =>
    arr.map((n, i) => <Label key={`${y}-${n}`} x={x0 + i * dx} y={y} start={from + i * step} end={end} center={false} size={64} color={color(i)}>{n}</Label>);
  const aS = w(0, 'missed');
  return (
    <>
      <ChoiceRow x={120} y={135} size={56} greenAt={0} reds={reds} />
      {/* A: 4 */}
      <Card x={60} y={265} w={1800} h={530} end={s1} />
      {NUMS.map((n, i) => (
        <Label key={n} x={120 + i * 150} y={cy} start={aS} end={s1} center={false} size={64} color={i === 0 || i === 5 ? GREY : C.ink}>
          {i === 0 || i === 5 ? <Struck at={w(0, NAMES[i])}>{n}</Struck> : n}
        </Label>
      ))}
      <Seq x={120} y={440} end={s1} parts={[[Pl('only 4 counted', RED), w(0, 'missed', 0, 12)]]} />
      {/* B: 5 */}
      <Card x={60} y={265} w={1800} h={530} start={s1} end={s2} />
      <Seq x={120} y={cy} end={s2} parts={[[T`9 -{}`, w(1, 'nine')], [T`4 =`, w(1, 'four')], [rc('5'), w(1, 'four', 0, 8)]]} />
      {[4, 5, 6, 7, 8, 9].map((d, i) => (
        <Tile key={d} x={120 + i * 100} y={450} s={0.6} color={GRN} text={String(d)} op={ease(f, w(1, 'four', 0, 0, 1) + i * 3, 8) * (f >= s1 && f < s2 ? 1 : 0)} />
      ))}
      <Seq x={780} y={470} end={s2} parts={[[Pl('6 digits', OK), w(1, 'six')]]} />
      {/* D: 7 */}
      <Card x={60} y={265} w={1800} h={530} start={s2} end={s4} />
      {run([13, 26, 39, 52, 65, 78, 91], 0, w(2, 'counted'), 6, cy, 120, 140, s4, (i) => (i === 1 && f >= w(2, 'twenty six') ? RED : C.ink))}
      <Seq x={1180} y={cy - 6} end={s4} parts={[[Pl('7 of them', RED), w(2, 'like')]]} />
      <Seq x={120} y={450} end={s4} parts={[[T`26 + 62 =`, w(3, 'twenty six')], [T`88`, w(3, 'eighty eight')]]} />
      <Seq x={120} y={570} end={s4} parts={[[Pl('88 is not a multiple of 13', RED), w(3, 'not')]]} />
      {/* E: 8 */}
      <Card x={60} y={265} w={1800} h={530} start={s4} />
      {run([29, 38, 47, 56, 65, 74, 83, 92], 0, w(4, 'twenty nine'), (w(4, 'ninety two') - w(4, 'twenty nine')) / 7, cy, 120, 140, INF)}
      <Seq x={120} y={420} parts={[[Pl('digit total 11', RED), w(4, 'eleven')]]} />
      <Seq x={120} y={540} parts={[[T`11 \times{}`, w(5, 'eleven')], [Pl('digit total', AMB), w(5, 'every')]]} />
      <Seq x={120} y={650} parts={[[Pl('still needed: ÷ 13', VIO), w(5, 'thirteen')]]} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Duo cx={480} y={150} scale={0.8} flipAt={wf(scene, 0, 'flip')} flipDur={30} totalBoxAt={wf(scene, 0, 'add')} />
    <DivBadge x={1000} y={260} start={wf(scene, 0, 'seven')} text="÷ 7" size={120} />
    <Seq x={120} y={620} parts={[[Tx('How many two-digit numbers work?', C.ink, 60), wf(scene, 1, 'how')]]} />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={140} start={0} color={GRN} size={56}>Your turn!</Chip>
    <div style={{ position: 'absolute', left: 60, top: 270, width: 1240, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: 48, fontWeight: 700, lineHeight: 1.4 }}>
      A two-digit number plus its reverse. For how many numbers is the total a multiple of 7?
    </div>
    <Label x={104} y={470} start={0} center={false} size={48} color={C.muted}>Reversing 20 gives 02, which is just 2.</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const V7 = [16, 25, 34, 43, 52, 61, 70];
const V14 = [59, 68, 77, 86, 95];
const VarAnswer: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L3 = at(scene, 3), L4 = at(scene, 4);
  const end = lineEnd(scene, 5);
  const fillAt = w(5, 'twelve');
  const t0 = w(2, 'sixteen');
  const seven = [t0, w(2, 'twenty five'), w(2, 'so', 0, 0), w(2, 'so', 0, 7), w(2, 'so', 0, 14), w(2, 'so', 0, 21), w(2, 'seventy')];
  const t14 = w(4, 'five'), t14e = w(4, 'nine');
  return (
    <>
      <Win from={0} to={L3}>
        <Seq x={100} y={160} parts={[[Tx('7 is prime,'), w(0, 'prime')], [Tx('doesn\'t divide 11'), w(0, 'doesn\'t')]]} />
        <Seq x={1000} y={155} parts={[[Tx('so 7 divides the'), w(0, 'must')], [Pl('digit total', AMB), w(0, 'digit')]]} />
        <NumLine y={330} start={w(1, 'total')} at18={w(1, 'eighteen')} marks={[{ v: 7, at: w(1, 'seven'), color: VIO }, { v: 14, at: w(1, 'fourteen'), color: GRN }]} />
        {V7.map((n, i) => <Chip key={n} x={120 + i * 150} y={480} start={seven[i]} color={VIO} soft size={56}>{n}</Chip>)}
        <Seq x={120} y={590} parts={[[Tx('tens digit: 1 to 7'), w(2, 'to seven')]]} />
        <Seq x={120} y={680} parts={[[Pl('7 numbers', VIO, 56), w(2, 'seven numbers')]]} />
      </Win>
      <Win from={L3} to={L4}>
        <Seq x={100} y={170} parts={[[Tx('70 counts ✓', OK, 64), w(3, 'counts')]]} />
        <Seq x={100} y={300} parts={[[T`70`, w(3, 'seventy')], [T`{}+ 7 =`, w(3, 'seven')], [T`77`, w(3, 'seventy seven')]]} />
        <Seq x={700} y={175} parts={[[Tx('70 reversed is 07, just'), w(3, 'reverse')], [T`7`, w(3, 'seven')]]} />
        <Seq x={100} y={430} parts={[[Pl('77 is a multiple of 7', OK), w(3, 'multiple')]]} />
      </Win>
      <Win from={L4}>
        <Seq x={100} y={160} parts={[[Tx('digit total 14', C.ink, 60), w(4, 'fourteen')]]} />
        {V14.map((n, i) => <Chip key={n} x={120 + i * 150} y={270} start={t14 + Math.round(((t14e - t14) * i) / 4)} color={GRN} soft size={56}>{n}</Chip>)}
        <Seq x={120} y={400} parts={[[Pl('total 14: 5 numbers', GRN), w(4, 'five numbers')]]} />
        <Seq x={120} y={520} parts={[[Pl('total 7: 7 numbers', VIO), w(4, 'seven')]]} />
        <Seq x={120} y={650} parts={[[T`7 + 5 =`, w(4, 'seven')]]} />
        <AnswerBox x={420} y={630} boxAt={w(4, 'is')} fillAt={fillAt} value="12" w={260} />
        <Confetti x={550} y={680} start={fillAt} seed={13} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const so = at(scene, 2, 0.1);
  return (
    <>
      <Win from={0} to={so - 6}>
        <Duo cx={480} y={150} scale={0.75} flipAt={w(0, 'reverse', 0, -20)} totalBoxAt={w(0, 'is', 0, -10)} total={<Tex tex={ac('11') + T`\times ?`} size={70} />} totalAt={w(0, 'eleven')} />
        <Label x={960} y={150} start={0} center={false} size={56} weight={900} color={GRN}>The big idea</Label>
        <Seq x={960} y={240} parts={[[Tx('two-digit number + its reverse', C.ink, 54), w(0, 'plus')]]} />
        <Seq x={960} y={340} parts={[[T`= 11 \times{}`, w(0, 'eleven')], [Pl('digit total', AMB), w(0, 'digit', 0, 0, 1)]]} />
        <Seq x={100} y={625} parts={[[Tx('a prime like 13 must divide the'), w(1, 'prime')], [Pl('digit total', AMB), w(1, 'digit')]]} />
        <Seq x={100} y={725} parts={[[Tx('and that leaves a short list'), w(1, 'leaves')]]} />
      </Win>
      <SignOff start={so} text="Try your house number!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-eleven': Eleven,
  'sol1-thirteen': Thirteen,
  'sol1-list': List,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 4" /> : null;

// YouTube thumbnail (`<slug>-thumb`): a "? ?" pair, a flip arrow, the swapped pair, "+" and a "?" total. No digits, no answer.
const TT: React.CSSProperties = { position: 'absolute', width: 130, height: 150, boxSizing: 'border-box', borderRadius: 22, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' };
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Mirror', <span key="u" style={{ color: VIO }}>Math</span>]}>
    <div style={{ position: 'relative', top: -10, width: 660, height: 640 }}>
      {[0, 1].map((k) => <div key={k} style={{ ...TT, left: 150 + k * 150, top: 10, border: `6px solid ${dcol(k)}`, background: `${dcol(k)}28`, color: dcol(k) }}>?</div>)}
      <svg width={420} height={110} viewBox="0 0 420 110" style={{ position: 'absolute', left: 120, top: 165 }}>
        <path d="M 95 6 C 95 105 245 105 245 44" fill="none" stroke={AMB} strokeWidth={12} strokeLinecap="round" />
        <path d="M 217 48 L 245 6 L 273 48 z" fill={AMB} />
      </svg>
      {[0, 1].map((k) => <div key={k} style={{ ...TT, left: 150 + (1 - k) * 150, top: 290, border: `6px solid ${dcol(k)}`, background: `${dcol(k)}28`, color: dcol(k) }}>?</div>)}
      <div style={{ position: 'absolute', left: 50, top: 300, fontSize: 110, fontWeight: 900 }}>+</div>
      <div style={{ position: 'absolute', left: 150, top: 460, width: 280, height: 8, borderRadius: 4, background: C.ink }} />
      <div style={{ position: 'absolute', left: 150, top: 490, width: 280, height: 110, boxSizing: 'border-box', borderRadius: 24, border: `6px dashed ${MET}`, background: '#fff', fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
