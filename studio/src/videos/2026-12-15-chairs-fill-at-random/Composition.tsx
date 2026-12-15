import { Audio, Sequence, staticFile, useCurrentFrame } from 'remotion';
import { ease, fadeUp, pop } from '../../lib/anim';
import { Explainer, at, type Scene, type SceneComponent, type Timeline } from '../../lib/Explainer';
import { Countdown } from '../../lib/PauseCard';
import { SignOff } from '../../lib/Brand';
import { Tex } from '../../lib/Tex';
import { Mark } from '../../lib/ui';
import { C } from '../../lib/theme';
import { ThumbFrame } from '../../lib/Thumb';
import WORDS from './words.json';

export const SLUG = '2026-12-15-chairs-fill-at-random';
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
const GREY = '#cfd6dd';

// ---------- word timing (words.json: frame of each spoken word relative to its line's start) ----------
type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number): [string, number][] => {
  const raw = (WORDS as unknown as Words)[`${s.id}:${i}`];
  const out: [string, number][] = [];
  for (const [w, f] of raw) for (const p of w.split('-')) if (p) out.push([p, f]);
  return out;
};
/** Scene-relative frame of a spoken phrase in line i. */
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
/** Frame just after the last spoken word of line i (answer chimes go here). */
const lineEnd = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return Math.min(s.lines[i].from + s.lines[i].frames - 4, s.lines[i].from + ws[ws.length - 1][1] + 14);
};

// ---------- text helpers ----------
const Tx = (t: string) => <span>{t}</span>;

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
/** Several parts on one baseline, each fading in at its own frame. Strings are KaTeX. */
const EqSplit: React.FC<{ x: number; y: number; parts: Part[]; size?: number; center?: boolean; color?: string; lastColor?: string; end?: number }> = ({
  x, y, parts, size = 60, center = false, color = C.ink, lastColor, end = INF,
}) => {
  const f = useCurrentFrame();
  if (f < parts[0][1] || f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, whiteSpace: 'nowrap', display: 'flex', gap: 14, alignItems: 'center', transform: `translateX(${center ? '-50%' : '0'})`, opacity: 1 - ease(f, end - 7, 7) }}>
      {parts.map(([t, s], i) => (
        <span key={i} style={{ display: 'inline-block', opacity: ease(f, s, 8), transform: `translateY(${(1 - ease(f, s, 10)) * 14}px)`, fontSize: 50, fontWeight: 800, color }}>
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
      background: soft ? '#fff' : color, color: soft ? color : '#fff', border: soft ? `4px solid ${color}` : 'none', borderRadius: 999, padding: '6px 28px', fontSize: size, fontWeight: 900, boxShadow: '0 4px 14px rgba(30,40,80,0.10)' }}>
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
    <div style={{ position: 'absolute', left: x, top: y, width: w, textAlign: center && w ? 'center' : undefined, transform: `translateX(${center ? '-50%' : '0'})`, whiteSpace: w ? 'normal' : 'nowrap', lineHeight: 1.2, fontSize: size, fontWeight: weight, color, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }}>{children}</div>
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

const Box: React.FC<{ x: number; y: number; w: number; h: number; start: number; end?: number; color?: string }> = ({ x, y, w, h, start, end = INF, color = VIO }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, boxSizing: 'border-box', border: `5px dashed ${color}`, borderRadius: 24, opacity: ease(f, start, 10) * (1 - ease(f, end - 7, 7)) }} />;
};

const Chime: React.FC<{ start: number }> = ({ start }) => (
  <Sequence from={start} durationInFrames={60} layout="none">
    <Audio src={CHIME} volume={0.3} />
  </Sequence>
);

// ---------- the chair icon ----------
const CW = 150, CH = 170, GP = 40;
type Win1 = [number, number];
type Wn = number | Win1 | Win1[] | undefined;
type Rec = Record<number, Wn>;
const wins = (w: Wn): Win1[] => (w === undefined ? [] : typeof w === 'number' ? [[w, INF]] : Array.isArray(w[0]) ? (w as Win1[]) : [w as Win1]);
/** 0..1 visibility of an item that starts at a frame or lives in one or more [start, end) windows. */
const wv = (f: number, w: Wn): number => Math.max(0, ...wins(w).map(([a, b]) => ease(f, a, 8) * (1 - ease(f, b - 6, 6))));
const wp = (f: number, w: Wn): number => Math.max(0, ...wins(w).map(([a, b]) => (f < a ? 0 : Math.min(1.15, pop(f, a)) * (1 - ease(f, b - 6, 6)))));

const ChairSvg: React.FC<{ stroke?: string }> = ({ stroke = GREY }) => (
  <svg viewBox="0 0 150 170" width="100%" height="100%">
    <rect x="26" y="6" width="98" height="86" rx="20" fill="#fff" stroke={stroke} strokeWidth="8" />
    <rect x="10" y="90" width="130" height="38" rx="14" fill="#fff" stroke={stroke} strokeWidth="8" />
    <rect x="26" y="126" width="12" height="40" rx="5" fill={GREY} />
    <rect x="112" y="126" width="12" height="40" rx="5" fill={GREY} />
  </svg>
);
/** Top-down seat for the round table: square seat, thick arc back on the side away from the table (up, before rotation). */
const TopSeatSvg: React.FC = () => (
  <svg viewBox="0 0 150 170" width="100%" height="100%">
    <path d="M8 62 Q75 -34 142 62" fill="none" stroke={GREY} strokeWidth="22" strokeLinecap="round" />
    <rect x="12" y="46" width="126" height="118" rx="26" fill="#fff" stroke={GREY} strokeWidth="8" />
  </svg>
);
const KidSvg: React.FC = () => (
  <svg viewBox="0 0 150 170" width="100%" height="100%">
    <circle cx="75" cy="44" r="25" fill={GRN} />
    <rect x="45" y="76" width="60" height="58" rx="26" fill={GRN} />
  </svg>
);
const BlockSvg: React.FC = () => (
  <svg viewBox="0 0 150 170" width="100%" height="100%">
    <circle cx="75" cy="96" r="30" fill={RED} />
    <path d="M61 82 L89 110 M89 82 L61 110" stroke="#fff" strokeWidth="9" strokeLinecap="round" />
  </svg>
);

const Chair: React.FC<{ x: number; y: number; s: number; kid?: Wn; block?: Wn; glow?: Wn; ring?: Wn; rot?: number; top?: boolean; strong?: boolean }> = ({ x, y, s, kid, block, glow, ring, rot = 0, top = false, strong = false }) => {
  const f = useCurrentFrame();
  const kv = wv(f, kid), bv = wv(f, block), gv = wv(f, glow), rv = wv(f, ring);
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: CW * s, height: CH * s }}>
      {gv > 0.01 && <div style={{ position: 'absolute', inset: -4 * s, borderRadius: 30 * s, background: `rgba(12,194,129,${0.12 * gv})`, boxShadow: `0 0 ${26 * gv}px ${8 * gv}px rgba(12,194,129,0.35)` }} />}
      <div style={{ position: 'absolute', inset: 0, opacity: 1 - (strong ? 0.2 : 0.55) * bv, transform: `rotate(${rot}deg)` }}>{top ? <TopSeatSvg /> : <ChairSvg stroke={strong ? '#9aa5b1' : GREY} />}</div>
      {rv > 0.01 && <div style={{ position: 'absolute', inset: -8, border: `6px solid ${AMB}`, borderRadius: 26 * Math.max(s, 0.5), opacity: rv }} />}
      {kv > 0.01 && <div style={{ position: 'absolute', inset: 0, transform: `scale(${wp(f, kid)})` }}><KidSvg /></div>}
      {bv > 0.01 && <div style={{ position: 'absolute', inset: 0, transform: `scale(${wp(f, block)})` }}><BlockSvg /></div>}
    </div>
  );
};

const rowW = (n: number, s: number) => (n * CW + (n - 1) * GP) * s;
const chairX = (cx: number, n: number, s: number, i: number) => cx - rowW(n, s) / 2 + i * (CW + GP) * s;
const spanX = (cx: number, n: number, s: number, a: number, b: number, pad = 12) => ({
  x: chairX(cx, n, s, a) - pad,
  w: chairX(cx, n, s, b) + CW * s - chairX(cx, n, s, a) + 2 * pad,
});

type Slide = { idx: number[]; dx: number; from: number };
const ChairRow: React.FC<{
  cx: number; y: number; s: number; n?: number; kids?: Rec; blocks?: Rec; glow?: Rec; ring?: Rec; nums?: boolean; numStart?: number; strong?: boolean;
  start?: number; end?: number; vals?: Record<number, [string, number, string?]>; slide?: Slide[];
}> = ({ cx, y, s, n = 6, kids = {}, blocks = {}, glow = {}, ring = {}, nums = false, numStart = 1, strong = false, start = -100, end = INF, vals = {}, slide = [] }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 8) * (1 - ease(f, end - 7, 7));
  const dxs = (i: number) => slide.reduce((a, sl) => a + (sl.idx.includes(i) ? sl.dx * ease(f, sl.from, 18) : 0), 0);
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      {Array.from({ length: n }, (_, i) => {
        const x = chairX(cx, n, s, i) + dxs(i);
        return (
          <div key={i}>
            <Chair x={x} y={y} s={s} kid={kids[i]} block={blocks[i]} glow={glow[i]} ring={ring[i]} strong={strong} />
            {nums && <div style={{ position: 'absolute', left: x - 20, top: y + CH * s + 2, width: CW * s + 40, textAlign: 'center', fontSize: 48, fontWeight: 900, color: C.muted, lineHeight: 1.1 }}>{i + numStart}</div>}
            {vals[i] && f >= vals[i][1] && (
              <div style={{ position: 'absolute', left: x - 30, top: y + CH * s + (nums ? 62 : 8), width: CW * s + 60, display: 'flex', justifyContent: 'center', ...fadeUp(f, vals[i][1], 10) }}>
                <Tex tex={vals[i][0]} size={52} color={vals[i][2] ?? C.ink} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/** Eight chairs round a table. */
const RoundTable: React.FC<{ cx: number; cy: number; R?: number; s?: number; kids?: Rec; blocks?: Rec; start?: number; end?: number }> = ({ cx, cy, R = 240, s = 0.55, kids = {}, blocks = {}, start = -100, end = INF }) => {
  const f = useCurrentFrame();
  if (f < start || f >= end) return null;
  const o = ease(f, start, 10) * (1 - ease(f, end - 7, 7));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: o }}>
      <div style={{ position: 'absolute', left: cx - 150, top: cy - 150, width: 300, height: 300, borderRadius: '50%', background: '#fff', border: `8px solid ${GREY}` }} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = (-90 + 45 * i) * (Math.PI / 180);
        const x = cx + R * Math.cos(a) - (CW * s) / 2;
        const y = cy + R * Math.sin(a) - (CH * s) / 2;
        return <Chair key={i} x={x} y={y} s={s} rot={45 * i} top kid={kids[i]} block={blocks[i]} />;
      })}
    </div>
  );
};

// ---------- question card, choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2a?: number; m2b?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2a = INF, m2b = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '14px 40px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      {mk(m1, 'Six chairs stand in a row.')} Kids come in {mk(m2a, 'one at a time')}. Each kid picks at random an empty chair that is {mk(m2b, 'not next to a taken chair')}, as long as such a chair exists. When there is none left, no more kids sit. What is the {mk(m3, 'expected number of kids')} who sit?
    </div>
  );
};
const LET = ['A', 'B', 'C', 'D', 'E'];
const CTEX = [T`\dfrac{37}{15}`, T`\dfrac{5}{2}`, T`\dfrac{8}{3}`, T`\dfrac{26}{9}`, T`\dfrac{349}{105}`];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; gap?: number; pulses?: Record<number, number>; check?: number; bad?: Record<number, number>; start?: number }> = ({
  x, y, size, gap = 20, pulses = {}, check = INF, bad = {}, start = 0,
}) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap, ...fadeUp(f, start, 8) }}>
      {CTEX.map((tx, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 3 && f >= check;
        const isBad = bad[i] !== undefined && f >= bad[i];
        const gp = green ? Math.min(1.1, pop(f, check)) : 1;
        return (
          <div key={i} style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 12, whiteSpace: 'nowrap', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : isBad ? RED : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '4px 22px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * gp})` }}>
            <span style={{ color: green ? '#fff' : VIO, fontWeight: 900 }}>{LET[i]}</span>
            <Tex tex={tx} size={size} color={green ? '#fff' : isBad ? RED : C.ink} />
            {green ? <span>✓</span> : null}
            {isBad && <div style={{ position: 'absolute', left: -6, top: '50%', width: `calc(100% + 12px)`, height: 8, marginTop: -4, borderRadius: 4, background: RED, transform: 'rotate(-4deg)', clipPath: `inset(0 ${(1 - ease(f, bad[i], 12)) * 100}% 0 0)` }} />}
          </div>
        );
      })}
    </div>
  );
};

// ---------- the table of averages ----------
const TV: Record<number, string> = { 1: '1', 2: '1', 3: '5/3', 4: '2', 5: '37/15', 6: '26/9' };
const Tbl: React.FC<{ x: number; y: number; cs: Record<number, number>; vs: Record<number, number>; hot?: Record<number, [number, number]>; green?: number; start?: number }> = ({ x, y, cs, vs, hot = {}, green = INF, start = 0 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 600, opacity: ease(f, start, 10) }}>
      <div style={{ display: 'flex', fontSize: 48, fontWeight: 900, color: C.muted, height: 64 }}>
        <div style={{ width: 215, paddingLeft: 20 }}>chairs</div>
        <div>average kids</div>
      </div>
      {[1, 2, 3, 4, 5, 6].map((n) => {
        const h = hot[n] && f >= hot[n][0] && f < hot[n][1];
        const g = n === 6 && f >= green;
        return (
          <div key={n} style={{ display: 'flex', alignItems: 'center', height: 88, marginBottom: 8, boxSizing: 'border-box', background: g ? 'rgba(33,196,93,0.14)' : '#fff', border: `5px solid ${g ? OK : h ? AMB : C.line}`, borderRadius: 20 }}>
            <div style={{ width: 215, paddingLeft: 40, fontSize: 52, fontWeight: 900, opacity: cs[n] === undefined ? 0 : ease(f, cs[n], 8) }}>{n}</div>
            <div style={{ opacity: vs[n] === undefined ? 0 : ease(f, vs[n], 8), color: g ? OK : C.ink, fontSize: 52, fontWeight: 900 }}>{TV[n]}</div>
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const kid = wf(scene, 0, 'beside');
  const q = wf(scene, 0, 'how many');
  return (
    <>
      <Chip x={960} y={190} center start={wf(scene, 0, "hazel's")} color={VIO} size={56}>Hazel's rule</Chip>
      <ChairRow cx={960} y={300} s={1} nums kids={{ 2: kid }} blocks={{ 1: kid + 12, 3: kid + 12 }} />
      <Label x={960} y={640} size={54} start={wf(scene, 0, 'nobody')}>Never sit next to a taken chair</Label>
      <div style={{ position: 'absolute', left: 1560, top: 200, width: 130, height: 130, borderRadius: '50%', background: 'rgba(123,97,255,0.16)', border: `6px solid ${VIO}`, color: VIO, fontSize: 100, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: ease(f, q, 10), transform: `scale(${0.8 + 0.2 * ease(f, q, 12)})` }}>?</div>
    </>
  );
};

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = {
    0: wf(scene, 3, 'thirty seven'),
    1: wf(scene, 3, 'five over two'),
    2: wf(scene, 3, 'eight over three'),
    3: wf(scene, 4, 'twenty six'),
    4: wf(scene, 4, 'three hundred forty nine'),
  };
  return (
    <>
      <ChairRow cx={960} y={300 - 150 * k} s={1 - 0.4 * k} nums kids={{ 2: -100 }} blocks={{ 1: -100, 3: -100 }} />
      <QCard y={330} w={1800} sz={50} m1={wf(scene, 0, 'six chairs')} m2a={wf(scene, 1, 'one at a time')} m2b={wf(scene, 1, 'next to a taken chair')} m3={wf(scene, 2, 'expected number')} />
      <ChoiceRow x={60} y={700} size={54} gap={24} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const t0 = wf(scene, 0, 'if this');
  const runs = [t0, wf(scene, 0, 'played'), wf(scene, 0, 'many', 0, 0, 0)];
  return (
    <>
      <QCard w={1800} sz={48} y={150} />
      <ChoiceRow x={60} y={470} size={48} gap={22} />
      <Chip x={960} y={610} center start={wf(scene, 0, 'average')} color={GRN} soft size={48}>expected = average over many, many runs</Chip>
      {[0, 1, 2].map((k) => (
        <div key={k}>
          <ChairRow cx={360 + 600 * k} y={715} s={0.3} start={runs[k]} />
          <Label x={360 + 600 * k} y={776} start={runs[k]} size={48} color={C.muted}>run {k + 1}: ?</Label>
        </div>
      ))}
      <div style={{ position: 'absolute', left: 1765, top: 725, fontSize: 64, fontWeight: 900, color: C.muted, opacity: ease(f, runs[2] + 14, 10) }}>…</div>
    </>
  );
};

// ---------- pause cards ----------
const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={160} />
    <ChoiceRow x={60} y={548} size={48} gap={18} />
    <ChairRow cx={700} y={700} s={0.42} nums />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: how can it end ----------
const Endings: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = 960, S = 0.85, Y = 290;
  const pairBox = (a: number, b: number, start: number) => {
    const sp = spanX(CX, 6, S, a, b, 14);
    return <Box key={a} x={sp.x} y={Y - 16} w={sp.w} h={236} start={start} end={L2 + 40} />;
  };
  const pairLabel = (a: number, b: number, start: number) => {
    const sp = spanX(CX, 6, S, a, b, 14);
    return <Label key={a} x={sp.x + sp.w / 2} y={Y + 232} start={start} end={L2 + 40} color={VIO}>≤ 1 kid</Label>;
  };
  const k1 = w(0, 'so'), k2 = w(0, 'at', 0, 4, 1) + 4, k3 = w(0, 'three');
  const t2a = w(1, 'chairs two'), t2b = w(1, 'five');
  return (
    <>
      <Win from={0} to={L2 + 40}>
        <ChairRow cx={CX} y={Y} s={S} nums kids={{ 0: k1, 2: k2, 4: k3 }} blocks={{ 1: k1 + 10, 3: k2 + 10, 5: k3 + 10 }} />
        {pairBox(0, 1, w(0, 'neighbor pair'))}
        {pairBox(2, 3, w(0, 'neighbor pair', 0, 6))}
        {pairBox(4, 5, w(0, 'neighbor pair', 0, 12))}
        {pairLabel(0, 1, w(0, 'at most one'))}
        {pairLabel(2, 3, w(0, 'at most one', 0, 6))}
        {pairLabel(4, 5, w(0, 'at most one', 0, 12))}
        <Chip x={CX} y={690} center start={k3 + 4} color={GRN} size={56}>at most 3 kids</Chip>
      </Win>
      <Win from={L2 + 40} to={L3 + 20}>
        <ChairRow cx={CX} y={Y} s={S} nums kids={{ 1: t2a, 4: t2b }} blocks={{ 0: t2a + 10, 2: t2a + 10, 3: t2b + 10, 5: t2b + 10 }} />
        <Chip x={CX} y={690} center start={w(1, 'block every')} color={AMB} size={56}>only 2 kids</Chip>
      </Win>
      <Win from={L3 + 20} to={INF}>
        <ChairRow cx={CX} y={Y} s={S} nums kids={{ 0: w(2, 'ends it') }} blocks={{ 1: w(2, 'ends it', 0, 12) }} glow={{ 2: w(2, 'stay free'), 3: w(2, 'stay free'), 4: w(2, 'stay free'), 5: w(2, 'stay free') }} />
        <Chip x={CX} y={690} center start={w(2, 'we need')} color={AMB} soft size={52}>Find: chance of only 2 kids</Chip>
        <Chip x={1500} y={300} start={L3 + 24} color={GRN} soft size={48}>3 kids</Chip>
        <Chip x={1500} y={390} start={L3 + 30} color={AMB} soft size={48}>2 kids</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: follow the first kid (probability tree) ----------
const NY = (k: number) => 240 + k * 100;
const Tree: React.FC<{ start: number; lit: Record<number, number>; leaves: Record<number, number>; mirror?: Record<number, [string, number]> }> = ({ start, lit, leaves, mirror = {} }) => {
  const f = useCurrentFrame();
  return (
    <>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        {[0, 1, 2, 3, 4, 5].map((k) => {
          const on = lit[k] !== undefined && f >= lit[k];
          const p = ease(f, start + k * 4, 14);
          return <path key={k} d={`M 250 490 C 350 490, 380 ${NY(k)}, 462 ${NY(k)}`} fill="none" stroke={on ? GRN : MET} strokeWidth={on ? 9 : 5} opacity={p} />;
        })}
      </svg>
      <Chip x={40} y={455} start={start - 10} color={VIO} soft size={48}>first kid</Chip>
      {[0, 1, 2, 3, 4, 5].map((k) => {
        const on = lit[k] !== undefined && f >= lit[k];
        const p = ease(f, start + k * 4, 12);
        return (
          <div key={k}>
            <div style={{ position: 'absolute', left: 340, top: NY(k) - 36, background: C.bg, fontSize: 48, fontWeight: 800, color: C.muted, padding: '0 6px', opacity: f >= start + 36 ? ease(f, start + 36, 10) : 0 }}>1/6</div>
            <div style={{ position: 'absolute', left: 470, top: NY(k) - 36, height: 72, boxSizing: 'border-box', padding: '0 22px', display: 'flex', alignItems: 'center', whiteSpace: 'nowrap', borderRadius: 999, fontSize: 48, fontWeight: 800, opacity: p, transform: `scale(${0.9 + 0.1 * p})`,
              background: on ? GRN : '#fff', color: on ? '#fff' : C.ink, border: `4px solid ${on ? GRN : C.line}` }}>chair {k + 1}</div>
            {leaves[k] !== undefined && (
              <Chip x={715} y={NY(k) - 36} start={leaves[k]} color={OK} size={48}>3 kids</Chip>
            )}
            {mirror[k] && (
              <Chip x={935} y={NY(k) - 36} start={mirror[k][1]} color={VIO} soft size={48}>⇄ {mirror[k][0]}</Chip>
            )}
          </div>
        );
      })}
    </>
  );
};

const First: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const PX = 1450, PS = 0.6, PY = 250;
  const kid1 = w(1, 'end chair');
  const t0 = w(1, 'wherever');
  type Dm = [number, number[], number, number[]]; // next chair, its blocks, one more chair, its blocks
  const dm: Dm[] = [[2, [3], 4, [5]], [3, [2, 4], 5, []], [4, [3, 5], 2, []], [5, [4], 2, [3]]];
  const demoK: Record<number, Win1[]> = {}, demoB: Record<number, Win1[]> = {};
  const add = (r: Record<number, Win1[]>, i: number, win: Win1) => { (r[i] = r[i] ?? []).push(win); };
  dm.forEach(([nx, nb, mo, mb], d) => {
    const t = t0 + d * 26;
    add(demoK, nx, [t, t + 26]); nb.forEach((b) => add(demoB, b, [t + 4, t + 26]));
    add(demoK, mo, [t + 10, t + 26]); mb.forEach((b) => add(demoB, b, [t + 14, t + 26]));
  });
  const sp15 = spanX(PX, 6, PS, 2, 5);
  const sp1 = spanX(PX, 6, PS, 0, 0), sp56 = spanX(PX, 6, PS, 4, 5);
  return (
    <>
      <Tree
        start={w(0, 'each chair')}
        lit={{ 0: w(1, 'end chair'), 2: w(2, 'chair three'), 3: w(3, 'chair four'), 5: w(3, 'chair six') }}
        leaves={{ 0: w(1, 'three kids'), 2: w(2, 'three kids'), 3: w(3, 'mirror image'), 5: w(3, 'chair six', 0, 20) }}
        mirror={{ 3: ['3', w(3, 'mirror image', 1)], 5: ['1', w(3, 'six of chair one', 3)] }}
      />
      {/* L2: first kid on chair 1 */}
      <Win from={L2} to={L3 + 12}>
        <ChairRow cx={PX} y={PY} s={PS} nums kids={{ 0: kid1, ...demoK }} blocks={{ 1: kid1 + 8, ...demoB }} />
        <Box x={sp15.x} y={PY - 14} w={sp15.w} h={188} start={w(1, 'row of four')} end={L3 + 12} />
        <Label x={sp15.x + sp15.w / 2} y={PY + 180} start={w(1, 'row of four')} color={VIO}>row of 4</Label>
      </Win>
      {/* L3: first kid on chair 3 */}
      <Win from={L3 + 12} to={L4 + 12}>
        <ChairRow cx={PX} y={PY} s={PS} nums kids={{ 2: w(2, 'chair three'), 0: w(2, 'one kid'), 4: w(2, 'each side', 0, 8) }} blocks={{ 1: w(2, 'chair three', 0, 10), 3: w(2, 'chair three', 0, 10), 5: w(2, 'each side', 0, 18) }} />
        <Box x={sp1.x} y={PY - 14} w={sp1.w} h={188} start={w(2, 'one chair')} end={L4 + 12} />
        <Label x={sp1.x + sp1.w / 2} y={PY + 180} start={w(2, 'one chair')} color={VIO}>1 chair</Label>
        <Box x={sp56.x} y={PY - 14} w={sp56.w} h={188} start={w(2, 'two on the right')} end={L4 + 12} />
        <Label x={sp56.x + sp56.w / 2} y={PY + 180} start={w(2, 'two on the right')} color={VIO}>2 chairs</Label>
      </Win>
      {/* L4: mirrors */}
      <Win from={L4 + 12} to={INF}>
        <Label x={1100} y={300} center={false} start={w(3, 'mirror image')} size={56} color={VIO}>chair 4 ⇄ chair 3</Label>
        <Label x={1100} y={430} center={false} start={w(3, 'six of chair one')} size={56} color={VIO}>chair 6 ⇄ chair 1</Label>
      </Win>
    </>
  );
};

// ---------- solution 1: the only-two ending ----------
const Two: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const CX = 960, S = 0.85, Y = 200;
  const k2 = w(0, 'chair two');
  const k5 = w(1, 'chair five');
  const sp3 = spanX(CX, 6, S, 3, 5, 14);
  const k4 = w(2, 'takes an end');
  const k6 = w(2, 'third kid');
  return (
    <>
      <ChairRow cx={CX} y={Y} s={S} nums
        kids={{ 1: k2, 4: [k5, k4], 3: k4 + 14, 5: k6 }}
        blocks={{ 0: k2 + 10, 2: k2 + 10, 3: [k5 + 14, k4], 5: [k5 + 14, k4], 4: k4 + 24 }} />
      <Box x={sp3.x} y={Y - 14} w={sp3.w} h={236} start={w(0, 'four five and six')} />
      <Label x={sp3.x + sp3.w / 2} y={Y + 232} start={w(0, 'four five and six', 0, 20)} color={VIO}>row of 3</Label>
      <Chip x={500} y={Y + 232} start={w(1, 'only two')} end={L3 + 10} color={AMB} size={48}>only 2 kids</Chip>
      {/* the tree under chair 2 */}
      <Chip x={60} y={625} start={w(0, 'chair two')} color={VIO} soft size={48}>chair 2</Chip>
      <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Line x1={265} y1={660} x2={420} y2={580} start={L3} />
        <Line x1={265} y1={660} x2={420} y2={730} start={w(2, 'takes an end')} />
      </svg>
      <Chip x={430} y={545} start={L3} color={AMB} soft size={48}>chair 5</Chip>
      <Label x={660} y={548} center={false} start={w(2, 'one over three')} size={48} color={C.muted}>1/3</Label>
      <Chip x={770} y={545} start={w(2, 'three', 0, 4, 0) + 20} color={AMB} size={48}>2 kids</Chip>
      <Chip x={430} y={695} start={w(2, 'takes an end')} color={OK} soft size={48}>chair 4 or 6</Chip>
      <Chip x={830} y={695} start={w(2, 'third kid')} color={OK} size={48}>3 kids</Chip>
      {/* mirror and the chance */}
      <Chip x={1060} y={500} start={w(3, 'mirror image')} end={L5} color={VIO} soft size={48}>⇄ chair 5 mirrors chair 2</Chip>
      <EqSplit x={1060} y={575} size={56} parts={[[Tx('only 2 kids ='), w(3, 'only two')], [T`\dfrac{2}{6}`, w(3, 'two over six')], [T`\times \dfrac{1}{3}`, w(3, 'times one')]]} />
      <EqSplit x={1060} y={705} size={56} parts={[[T`= \dfrac{1}{9}`, w(4, 'one over nine')]]} lastColor={AMB} />
      <Label x={1250} y={725} center={false} start={w(4, 'three kids')} size={56} color={OK}>3 kids = 8/9</Label>
    </>
  );
};
const Line: React.FC<{ x1: number; y1: number; x2: number; y2: number; start: number }> = ({ x1, y1, x2, y2, start }) => {
  const f = useCurrentFrame();
  const p = ease(f, start, 12);
  return <path d={`M ${x1} ${y1} L ${x1 + (x2 - x1) * p} ${y1 + (y2 - y1) * p}`} stroke={MET} strokeWidth={6} fill="none" />;
};

// ---------- solution 1: the answer ----------
const Answer1: SceneComponent = ({ scene }) => {
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const L2 = at(scene, 1);
  const end = lineEnd(scene, 1);
  return (
    <>
      <ChoiceRow x={300} y={170} size={54} gap={24} check={w(1, 'twenty six')} />
      <EqSplit x={960} y={350} center parts={[[T`2 \times`, w(0, 'two')], [T`\dfrac{1}{9}`, w(0, 'one over')], [T`+ \; 3 \times`, w(0, 'plus')], [T`\dfrac{8}{9}`, w(0, 'eight over')]]} size={72} />
      <Card x={600} y={570} w={720} h={265} start={L2 + 4} color={OK} />
      <Eq x={960} y={592} center start={w(1, 'twenty six')} tex={T`= \dfrac{26}{9}`} size={88} color={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: the idea ----------
const Idea: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const edges: [number, number, number, number][] = [
    [480, 340, 180, 450], [480, 340, 330, 450], [480, 340, 480, 450], [480, 340, 630, 450], [480, 340, 780, 450],
    [180, 450, 135, 560], [180, 450, 225, 560], [330, 450, 285, 560], [330, 450, 375, 560], [480, 450, 435, 560], [480, 450, 525, 560],
    [630, 450, 585, 560], [630, 450, 675, 560], [780, 450, 735, 560], [780, 450, 825, 560],
    [330, 450, 435, 560], [630, 450, 525, 560], [180, 450, 285, 560], [780, 450, 675, 560],
  ];
  const tStart = w(0, 'listing');
  const lad = w(0, 'build up');
  const sl = w(1, 'splits');
  const SX = sl + 14;
  const bx = { l: spanX(960, 10, 0.5, 0, 2, 12), r: spanX(960, 10, 0.5, 6, 9, 12) };
  return (
    <>
      <Win from={0} to={L2 + 14}>
        <ChairRow cx={480} y={220} s={0.4} n={10} start={w(0, 'longer rows')} />
        <svg width={1920} height={1080} style={{ position: 'absolute', left: 0, top: 0 }}>
          {edges.map((e, i) => (
            <line key={i} x1={e[0]} y1={e[1]} x2={e[2]} y2={e[3]} stroke={MET} strokeWidth={5} opacity={ease(f, tStart + i, 10)} />
          ))}
          {[[480, 340], [180, 450], [330, 450], [480, 450], [630, 450], [780, 450], [135, 560], [225, 560], [285, 560], [375, 560], [435, 560], [525, 560], [585, 560], [675, 560], [735, 560], [825, 560]].map((p, i) => (
            <circle key={i} cx={p[0]} cy={p[1]} r={14} fill={AMB} opacity={ease(f, tStart + i, 10)} />
          ))}
        </svg>
        <Label x={480} y={620} start={w(0, 'messy')} size={96} color={C.muted}>…</Label>
        <Label x={960} y={400} start={lad} size={110} color={VIO}>→</Label>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <ChairRow key={n} cx={1100 + rowW(n, 0.3) / 2} y={220 + (n - 1) * 85} s={0.3} n={n} start={w(0, 'small rows') - 24 + n * 4} />
        ))}
        <Label x={1280} y={740} start={w(0, 'small rows')} size={48} color={VIO}>1, 2, 3, 4, 5, 6 chairs</Label>
      </Win>
      <Win from={L2 + 14} to={INF}>
        <ChairRow cx={960} y={290} s={0.5} n={10} kids={{ 4: w(1, 'kid') }} blocks={{ 3: w(1, 'both neighbors'), 5: w(1, 'both neighbors') }}
          glow={{ 0: w(2, 'picks evenly'), 1: w(2, 'picks evenly'), 2: w(2, 'picks evenly') }}
          slide={[{ idx: [0, 1, 2], dx: -45, from: SX }, { idx: [6, 7, 8, 9], dx: 45, from: SX }]} />
        <Box x={bx.l.x - 45} y={270} w={bx.l.w} h={150} start={w(1, 'two shorter')} />
        <Box x={bx.r.x + 45} y={270} w={bx.r.w} h={150} start={w(1, 'two shorter')} />
        <Label x={bx.l.x - 45 + bx.l.w / 2} y={430} start={w(1, 'two shorter', 0, 6)} color={VIO}>left piece</Label>
        <Label x={bx.r.x + 45 + bx.r.w / 2} y={430} start={w(1, 'two shorter', 0, 14)} color={VIO}>right piece</Label>
        <Chip x={bx.l.x - 45 + bx.l.w / 2} y={500} center start={w(2, 'fresh row')} color={GRN} size={48}>fresh row</Chip>
        <Chip x={bx.r.x + 45 + bx.r.w / 2} y={500} center start={w(2, 'fresh row', 0, 10)} color={GRN} size={48}>fresh row</Chip>
        <EqSplit x={110} y={640} size={52} parts={[[Tx('average for a row'), w(3, 'average')], [Tx('= 1'), w(3, 'one')], [Tx('+ average of left piece'), w(3, 'averages')], [Tx('+ average of right piece'), w(3, 'two pieces')]]} />
      </Win>
    </>
  );
};

// ---------- solution 2: the table ----------
const SmallRow: React.FC<{ y: number; n: number; start: number; kids: Rec; blocks: Rec; tag?: [string, number]; label?: string }> = ({ y, n, start, kids, blocks, tag }) => {
  const s = 0.5;
  const cx = 100 + rowW(n, s) / 2;
  return (
    <>
      <ChairRow cx={cx} y={y} s={s} n={n} start={start} kids={kids} blocks={blocks} />
      {tag && <Label x={100 + rowW(n, s) + 40} y={y + 14} center={false} start={tag[1]} size={48} color={GRN}>{tag[0]}</Label>}
    </>
  );
};
const TableScene: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5, 6].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const cs: Record<number, number> = {
    1: w(0, 'one', 0, 0, 0), 2: w(0, 'two', 0, 0, 0), 3: L[1], 4: w(0, 'four chairs'), 5: L[2], 6: L[4],
  };
  const v1 = w(0, 'one kid');
  const vs: Record<number, number> = { 1: v1, 2: v1 + 6, 3: w(1, 'five over three'), 4: w(0, 'hold two', 1), 5: w(3, 'thirty seven'), 6: w(6, 'twenty six') };
  const hot: Record<number, [number, number]> = { 1: [cs[1], L[1]], 2: [cs[2], L[1]], 3: [L[1], L[2]], 4: [cs[4], L[1]], 5: [L[2], L[4]], 6: [L[4], INF] };
  // L1: small rows
  const m = w(1, 'the middle'), e1 = w(1, 'an end'), e2 = w(1, 'gives two');
  const fv = [w(2, 'five over three'), w(2, 'one', 0, 0, 0) , w(2, 'two'), w(2, 'one', 0, 0, 1), w(2, 'five over three', 0, 0, 1)];
  const fiveVals: Record<number, [string, number, string?]> = { 0: [T`\dfrac{5}{3}`, fv[0]], 1: ['1', fv[1]], 2: ['2', fv[2]], 3: ['1', fv[3]], 4: [T`\dfrac{5}{3}`, fv[4]] };
  const fiveRings: Rec = { 0: [fv[0], fv[1]], 1: [fv[1], fv[2]], 2: [fv[2], fv[3]], 3: [fv[3], fv[4]], 4: [fv[4], L[3]] };
  const six0 = w(4, 'an end'), six3 = w(4, 'chair three'), six4 = w(4, 'or four');
  const sixV = w(4, 'worth') + 4;
  const sixVals: Record<number, [string, number, string?]> = {
    0: ['2', sixV], 2: ['2', sixV], 3: ['2', sixV], 5: ['2', sixV],
    1: [T`\dfrac{5}{3}`, w(5, 'five over three')], 4: [T`\dfrac{5}{3}`, w(5, 'five over three', 0, 6)],
  };
  const sixRings: Rec = { 0: six0, 5: six0 + 4, 2: six3, 3: six4, 1: w(5, 'chair two'), 4: w(5, 'or five') };
  return (
    <>
      <Tbl x={1260} y={165} cs={cs} vs={vs} hot={hot} green={vs[6]} />
      {/* L1 */}
      <Win from={0} to={L[1] + 30}>
        <SmallRow y={230} n={1} start={cs[1]} kids={{ 0: cs[1] }} blocks={{}} tag={['1 kid', v1]} />
        <SmallRow y={360} n={2} start={cs[2]} kids={{ 0: cs[2] + 6 }} blocks={{ 1: cs[2] + 16 }} tag={['1 kid', v1]} />
        <SmallRow y={490} n={4} start={cs[4]} kids={{ 0: w(0, 'always'), 3: w(0, 'hold two', 0, 4) }} blocks={{ 1: w(0, 'always', 0, 8), 2: w(0, 'hold two', 0, 12) }} tag={['2 kids', vs[4]]} />
      </Win>
      {/* L2: three chairs */}
      <Win from={L[1] + 30} to={L[2] + 6}>
        <ChairRow cx={400} y={230} s={0.85} n={3} nums
          kids={{ 1: [m, e1], 0: e1 + 4, 2: e2 }} blocks={{ 0: [m + 8, e1], 2: [m + 8, e1], 1: e1 + 14 }} />
        <Label x={720} y={250} center={false} start={w(1, 'one kid')} size={48} color={GRN}>middle → 1 kid</Label>
        <Label x={720} y={330} center={false} start={e2 + 6} size={48} color={GRN}>end → 2 kids</Label>
        <EqSplit x={100} y={520} parts={[[T`(1 + 2 + 2) \div 3`, w(1, 'that averages')]]} size={60} />
        <EqSplit x={100} y={630} parts={[[T`= \dfrac{5}{3}`, w(1, 'five over three')]]} size={60} lastColor={OK} />
      </Win>
      {/* L3: five chairs */}
      <Win from={L[2] + 6} to={L[3] + 6}>
        <ChairRow cx={480} y={230} s={0.85} n={5} nums ring={fiveRings} vals={fiveVals} />
        <Label x={100} y={580} center={false} start={w(2, 'leave')} size={48} color={C.muted}>the pieces left over are worth</Label>
      </Win>
      {/* L4 */}
      <Win from={L[3] + 6} to={L[4] + 6}>
        <EqSplit x={80} y={220} parts={[[T`1 + \left(\dfrac{5}{3} + 1 + 2 + 1 + \dfrac{5}{3}\right) \div 5`, L[3]]]} size={58} />
        <EqSplit x={80} y={400} parts={[[T`= 1 + \dfrac{22}{15}`, w(3, 'add one')]]} size={60} />
        <EqSplit x={80} y={570} parts={[[T`= \dfrac{37}{15}`, w(3, 'thirty seven')]]} size={64} lastColor={OK} />
      </Win>
      {/* L5-L6: six chairs */}
      <Win from={L[4] + 6} to={L[6] + 4}>
        <ChairRow cx={590} y={230} s={0.85} n={6} nums ring={sixRings} vals={sixVals} />
      </Win>
      {/* L7 */}
      <Win from={L[6] + 4} to={INF}>
        <EqSplit x={60} y={220} parts={[[T`1 + \left(2 + \dfrac{5}{3} + 2 + 2 + \dfrac{5}{3} + 2\right) \div 6`, L[6]]]} size={56} />
        <EqSplit x={60} y={400} parts={[[T`= 1 + \dfrac{17}{9}`, w(6, 'add one')]]} size={60} />
        <Card x={40} y={570} w={420} h={230} start={w(6, 'twenty six')} color={OK} />
        <EqSplit x={80} y={590} parts={[[T`= \dfrac{26}{9}`, w(6, 'twenty six')]]} size={72} lastColor={OK} />
      </Win>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const L = [0, 1, 2, 3, 4, 5].map((i) => at(scene, i));
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const E = (i: number) => (i < 5 ? L[i + 1] + 10 : INF);
  const bad = { 0: w(0, 'not six'), 1: w(1, 'as if'), 2: w(4, 'only happens'), 4: w(5, 'never hold') };
  const CY = 330, CHh = 480;
  return (
    <>
      <ChoiceRow x={150} y={165} size={54} gap={24} bad={bad} />
      {/* A */}
      <Win from={L[0]} to={E(0)}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[0]} />
        <Eq x={200} y={365} start={w(0, 'thirty seven')} tex={T`\dfrac{37}{15}`} size={72} color={RED} />
        <Label x={400} y={400} center={false} start={w(0, 'five chairs')} size={56} color={RED}>→ 5 chairs</Label>
        <ChairRow cx={480} y={600} s={0.6} n={5} start={w(0, 'five chairs')} />
        <Label x={480} y={725} start={w(0, 'five chairs')} size={52}>5 chairs</Label>
        <ChairRow cx={1360} y={600} s={0.6} n={6} start={w(0, 'not six')} />
        <Label x={1360} y={725} start={w(0, 'not six')} size={52}>6 chairs</Label>
      </Win>
      {/* B */}
      <Win from={L[1]} to={E(1)}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[1]} />
        <Eq x={200} y={365} start={w(1, 'five over two')} tex={T`\dfrac{5}{2}`} size={72} color={RED} />
        <EqSplit x={200} y={580} parts={[[T`(2 + 3) \div 2`, w(1, 'two kids')]]} size={64} />
        <Chip x={900} y={420} start={w(1, 'as if')} color={RED} soft size={52}>as if equally likely</Chip>
      </Win>
      {/* bars */}
      <Win from={L[2]} to={E(2)}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[2]} />
        <Bars start={w(2, 'three kids')} two={w(2, 'as two')} eight={w(2, 'eight times')} />
      </Win>
      {/* C */}
      <Win from={L[3]} to={E(3)}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[3]} />
        <EqSplit x={200} y={400} parts={[[T`\dfrac{8}{3}`, w(3, 'eight over three')], [T`= 2 \times`, w(3, 'two')], [T`\dfrac{1}{3}`, w(3, 'one over three')], [T`+ 3 \times \dfrac{2}{3}`, w(3, 'one over three', 0, 8)]]} size={76} color={RED} />
        <Chip x={200} y={600} start={w(3, 'what')} color={RED} soft size={52}>what you'd get if only 2 kids had chance 1/3</Chip>
      </Win>
      {/* chair 2 or 5 */}
      <Win from={L[4]} to={E(4)}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[4]} />
        <Chip x={200} y={440} start={w(4, 'first kid')} color={RED} soft size={56}>first kid: chair 2 or 5</Chip>
        <Label x={960} y={438} center={false} start={w(4, 'first kid')} size={64} color={C.muted}>→</Label>
        <Eq x={1100} y={410} start={w(4, 'only happens')} tex={T`\dfrac{1}{3}`} size={84} color={RED} />
        <Chip x={200} y={620} start={w(4, 'chair two')} color={RED} size={56}>missing!</Chip>
      </Win>
      {/* E */}
      <Win from={L[5]} to={INF}>
        <Card x={120} y={CY} w={1680} h={CHh} start={L[5]} />
        <EqSplit x={200} y={380} parts={[[T`\dfrac{349}{105}`, w(5, 'seven chair')], [Tx('= 7 chairs'), w(5, 'seven chair', 1)]]} size={76} color={RED} />
        <EqSplit x={1000} y={380} parts={[[T`\dfrac{349}{105} > 3`, w(5, 'over three')]]} size={76} color={RED} />
        <ChairRow cx={620} y={590} s={0.6} n={6} start={w(5, 'six chairs')} kids={{ 0: w(5, 'six chairs', 0, 6), 2: w(5, 'six chairs', 0, 16), 4: w(5, 'six chairs', 0, 26) }} blocks={{ 1: w(5, 'six chairs', 0, 12), 3: w(5, 'six chairs', 0, 22), 5: w(5, 'six chairs', 0, 32) }} />
        <Chip x={1060} y={615} start={w(5, 'four kids')} color={RED} soft size={52}>no room for a 4th</Chip>
      </Win>
    </>
  );
};
const Bars: React.FC<{ start: number; two: number; eight: number }> = ({ start, two, eight }) => {
  const f = useCurrentFrame();
  const base = 735, mx = 210;
  return (
    <>
      <div style={{ position: 'absolute', left: 560, top: base - mx * ease(f, start, 18), width: 200, height: mx * ease(f, start, 18), background: GRN, borderRadius: '16px 16px 0 0' }} />
      <Eq x={660} y={base - mx - 135} center start={start + 14} tex={T`\dfrac{8}{9}`} size={56} />
      <Label x={660} y={base + 6} start={start} size={52}>3 kids</Label>
      <div style={{ position: 'absolute', left: 1060, top: base - (mx / 8) * ease(f, two, 14), width: 200, height: (mx / 8) * ease(f, two, 14) + 1, background: AMB, borderRadius: '12px 12px 0 0' }} />
      <Eq x={1160} y={base - mx / 8 - 135} center start={two + 10} tex={T`\dfrac{1}{9}`} size={56} />
      <Label x={1160} y={base + 6} start={two} size={52}>2 kids</Label>
      <Chip x={1500} y={430} start={eight} color={RED} size={60}>8 times</Chip>
      <div style={{ position: 'absolute', left: 540, top: base, width: 760, height: 6, background: MET, borderRadius: 3 }} />
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <RoundTable cx={900} cy={500} />
    <Label x={430} y={470} start={wf(scene, 0, 'eight chairs')} size={56} color={VIO}>8 chairs</Label>
    <Label x={1490} y={400} center start={wf(scene, 0, 'same rule')} size={54} w={500}>Same rule. Expected number of kids?</Label>
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <RoundTable cx={640} cy={450} />
    <Label x={60} y={745} center={false} start={4} size={52}>Same rule. Expected number of kids?</Label>
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2), L4 = at(scene, 3);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const end = lineEnd(scene, 3);
  const k = w(0, 'first kid');
  const roll = w(1, 'form a');
  return (
    <>
      <RoundTable cx={960} cy={480} kids={{ 0: k }} blocks={{ 1: w(0, 'blocks'), 7: w(0, 'blocks') }} end={roll + 6} />
      <ChairRow cx={700} y={225} s={0.85} n={5} start={roll} />
      <Chip x={700} y={125} center start={w(1, 'five chairs')} color={VIO} soft size={48}>the other 5 chairs</Chip>
      <Eq x={1190} y={235} start={w(1, 'thirty seven')} tex={T`\dfrac{37}{15}`} size={64} color={VIO} />
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={400} center parts={[[T`1`, w(2, 'first kid')], [T`+ \dfrac{37}{15}`, w(2, 'first kid', 0, 14)]]} size={64} />
      </Win>
      <Card x={600} y={590} w={720} h={200} start={L4 + 2} color={OK} />
      <Eq x={960} y={610} center start={w(3, 'fifty two')} tex={T`= \dfrac{52}{15}`} size={68} color={OK} />
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L2 = at(scene, 1);
  const w = (i: number, p: string, sk = 0, off = 0, nth = 0) => wf(scene, i, p, sk, off, nth);
  const t = w(0, 'solve the small');
  const cs: Record<number, number> = {}, vs: Record<number, number> = {};
  [1, 2, 3, 4, 5, 6].forEach((n) => { cs[n] = t + n * 3; vs[n] = t + 6 + n * 3; });
  return (
    <>
      <Label x={80} y={260} center={false} start={w(0, 'random choice')} end={L2} size={64} weight={900} w={1040}>A random choice splits the row into smaller rows</Label>
      <Label x={80} y={520} center={false} start={t} end={L2} size={64} weight={900} color={GRN} w={1040}>→ solve the small rows first</Label>
      <Tbl x={1260} y={165} cs={cs} vs={vs} start={t - 4} />
      <SignOff start={at(scene, 1, 0.1)} text="Next time chairs fill up, watch the middle seat. Happy sitting!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-endings': Endings,
  'sol1-first': First,
  'sol1-two': Two,
  'sol1-answer': Answer1,
  'sol2-idea': Idea,
  'sol2-table': TableScene,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 10-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the six chairs, two kids seated, chair 6 still free. No answer, no choices, no fractions.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 10 Practice" lines={['Room for', <span key="u" style={{ color: RED }}>One More?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 420 }}>
      <ChairRow strong cx={330} y={150} s={0.6} kids={{ 1: -100, 3: -100 }} blocks={{ 0: -100, 2: -100, 4: -100 }} glow={{ 5: -100 }} />
      <div style={{ position: 'absolute', left: 560, top: 20, width: 110, height: 110, borderRadius: '50%', background: VIO, color: '#fff', fontSize: 90, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>?</div>
    </div>
  </ThumbFrame>
);

export type { Scene };
