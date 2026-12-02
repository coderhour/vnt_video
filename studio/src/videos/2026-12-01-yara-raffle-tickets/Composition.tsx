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

export const SLUG = '2026-12-01-yara-raffle-tickets';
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

type Words = Record<string, [string, number][]>;
const WS = (s: Scene, i: number) => (WORDS as unknown as Words)[`${s.id}:${i}`];

/** Scene-relative frame of a spoken phrase in line i (word timing from the WAV's voiced segments, words.json). */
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
/** Frames of a run of spoken words in order (other words in between are skipped); `after` = a phrase to start behind. */
const sq = (s: Scene, i: number, words: string, after?: string) => {
  const ws = WS(s, i);
  let cur = 0;
  if (after) {
    const toks = after.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    for (let k = 0; k + toks.length <= ws.length; k++) {
      if (toks.every((t, j) => ws[k + j][0] === t)) { cur = k + toks.length; break; }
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

const gc = (s: string | number) => T`\textcolor{#0cc281}{${s}}`;
const vc = (s: string | number) => T`\textcolor{#7b61ff}{${s}}`;
const rc = (s: string | number) => T`\textcolor{#ef4343}{${s}}`;
const W = (t: string) => <span>{t}</span>;
const A_ = vc('A');
const B_ = vc('B');
const C_ = vc('C');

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

const GOLD = '#d99a00';
const GOLD_SOFT = 'rgba(217, 154, 0, 0.16)';
const LEAF = '#e6f8ef';

/** Exact-token frame (scene-relative) of the nth spoken occurrence of `word` in line i. */
const wd = (s: Scene, i: number, word: string, nth = 0) => {
  const ws = WS(s, i);
  let seen = 0;
  for (let k = 0; k < ws.length; k++) {
    if (ws[k][0] === word) {
      if (seen++ < nth) continue;
      return s.lines[i].from + ws[k][1];
    }
  }
  throw new Error(`word "${word}" #${nth} not in line ${i} of ${s.id}`);
};
/** Chime frame: just after the spoken answer, never later than the line's end. */
const endOf = (s: Scene, i: number) => {
  const ws = WS(s, i);
  return s.lines[i].from + Math.min(s.lines[i].frames - 8, ws[ws.length - 1][1] + 30);
};

// ---------- raffle tickets ----------
const Ticket: React.FC<{ x: number; y: number; w?: number; h?: number; num: string; rot?: number; start?: number; ring?: boolean; dim?: number; fs?: number; still?: boolean; end?: number }> = ({
  x, y, w = 300, h = 190, num, rot = 0, start = 0, ring = false, dim = 1, fs, still = false, end = INF,
}) => {
  const f = useCurrentFrame();
  if ((!still && f < start) || f >= end) return null;
  const n = h * 0.15, r = 18;
  const d = `M${r},0 H${w - r} Q${w},0 ${w},${r} V${h / 2 - n} A${n},${n} 0 0 0 ${w},${h / 2 + n} V${h - r} Q${w},${h} ${w - r},${h} H${r} Q0,${h} 0,${h - r} V${h / 2 + n} A${n},${n} 0 0 0 0,${h / 2 - n} V${r} Q0,0 ${r},0 Z`;
  const sc = still ? 1 : Math.min(1.06, pop(f, start));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, opacity: dim * (still ? 1 : ease(f, start, 6)) * (1 - ease(f, end - 7, 7)), transform: `rotate(${rot}deg) scale(${sc})`, filter: 'drop-shadow(0 6px 12px rgba(30,40,80,0.16))' }}>
      <svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
        <path d={d} fill="#fff" stroke={ring ? GOLD : GRN} strokeWidth={8} />
        <line x1={w * 0.17} y1={14} x2={w * 0.17} y2={h - 14} stroke={ring ? GOLD : GRN} strokeWidth={4} strokeDasharray="4 12" opacity={0.7} />
      </svg>
      <div style={{ position: 'absolute', left: w * 0.17, right: 0, top: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: fs ?? h * 0.55, fontWeight: 900, color: C.ink }}>{num}</div>
      {ring && <div style={{ position: 'absolute', left: -14, top: -14, right: -14, bottom: -14, border: `7px solid ${GOLD}`, borderRadius: 40 }} />}
    </div>
  );
};

/** The row of tickets 1, 2, 3, …, last (group of width 1560 × height 190 at scale 1). */
const TickRow: React.FC<{ gx: number; gy: number; sc: number; last?: string; still?: boolean }> = ({ gx, gy, sc, last = '300', still = true }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: gx, top: gy, width: 1560, height: 190, transformOrigin: '0 0', transform: `scale(${sc})` }}>
      <Ticket x={0} y={10} num="1" rot={-5} start={0} still={still} />
      <Ticket x={340} y={0} num="2" rot={3} start={4} still={still} />
      <Ticket x={680} y={10} num="3" rot={-3} start={8} still={still} />
      <div style={{ position: 'absolute', left: 1010, top: 20, width: 160, textAlign: 'center', fontSize: 120, fontWeight: 900, color: C.ink, lineHeight: 1, opacity: still ? 1 : ease(f, 10, 8) }}>…</div>
      <Ticket x={1210} y={0} w={350} num={last} rot={4} start={12} still={still} fs={110} />
    </div>
  );
};

// ---------- question card and the five choice chips ----------
const mk = (on: number, children: React.ReactNode) => (on >= INF ? <span>{children}</span> : <Mark on={on}>{children}</Mark>);
const QCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 150, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, 'from 1 to 300')} have {mk(m2, 'no common factor with 30 other than 1')} and are {mk(m3, 'not perfect squares')}?
    </div>
  );
};
const VCard: React.FC<{ x?: number; y?: number; w: number; sz: number; m1?: number; m2?: number; m3?: number }> = ({ x = 60, y = 270, w, sz, m1 = INF, m2 = INF, m3 = INF }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, boxSizing: 'border-box', background: C.card, borderRadius: 28, padding: '16px 44px', boxShadow: '0 6px 24px rgba(30,40,80,0.08)', fontSize: sz, fontWeight: 700, lineHeight: 1.4, ...fadeUp(f, 0, 8) }}>
      How many whole numbers {mk(m1, 'from 1 to 210')} have no common factor with {mk(m2, '42')} other than 1, and are {mk(m3, 'not perfect squares')}?
    </div>
  );
};
const CHOICES = ['70', '75', '76', '80', '90'];
const ChoiceRow: React.FC<{ x: number; y: number; size: number; pulses?: number[]; greenAt?: number; start?: number; end?: number }> = ({ x, y, size, pulses = [], greenAt = INF, start = 0, end = INF }) => {
  const f = useCurrentFrame();
  if (f >= end) return null;
  return (
    <div style={{ position: 'absolute', left: x, top: y, display: 'flex', gap: 22, opacity: 1 - ease(f, end - 7, 7), ...fadeUp(f, start, 8) }}>
      {CHOICES.map((c, i) => {
        const p = pulses[i] === undefined ? 0 : Math.sin(Math.PI * Math.min(1, Math.max(0, (f - pulses[i]) / 26)));
        const green = i === 1 && f >= greenAt;
        const gp = green ? pop(f, greenAt) : 1;
        return (
          <div key={i} style={{ position: 'relative', background: green ? OK : C.card, color: green ? '#fff' : C.ink, border: `4px solid ${green ? OK : p > 0.05 ? VIO : 'transparent'}`, borderRadius: 18, padding: '8px 28px', fontSize: size, fontWeight: 800, boxShadow: '0 4px 14px rgba(30,40,80,0.08)', transform: `scale(${(1 + 0.1 * p) * Math.min(1.12, gp)})` }}>
            {c}{green ? ' ✓' : ''}
          </div>
        );
      })}
    </div>
  );
};

// ---------- intro ----------
const Intro: SceneComponent = ({ scene }) => (
  <>
    <TickRow gx={180} gy={330} sc={1} still={false} />
    <Chip x={180} y={225} start={wd(scene, 0, "yara's")} color={VIO} size={56}>Yara</Chip>
    <Chip x={960} y={620} center start={wd(scene, 0, 'which')} color={GRN} size={80}>Which ones win?</Chip>
  </>
);

// ---------- question ----------
const Question: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const k = ease(f, 0, 26);
  const pulses = [wd(scene, 4, 'seventy'), wd(scene, 4, 'seventy-five'), wd(scene, 4, 'seventy-six'), wd(scene, 4, 'eighty'), wd(scene, 4, 'ninety')];
  return (
    <>
      <TickRow gx={180 + 920 * k} gy={330 - 205 * k} sc={1 - 0.5 * k} />
      <Label x={60} y={235} center={false} start={at(scene, 1)} size={52} color={VIO}>Yara's winning rule</Label>
      <QCard y={312} w={1800} sz={52} m1={wd(scene, 2, 'one')} m2={wd(scene, 2, 'no')} m3={wd(scene, 3, 'not')} />
      <ChoiceRow x={120} y={600} size={60} pulses={pulses} />
    </>
  );
};

// ---------- asked ----------
const Asked: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1800} sz={48} y={150} />
    <ChoiceRow x={60} y={338} size={48} />
    <Label x={100} y={440} center={false} size={48} color={MET} start={0}>What we know</Label>
    <EqSplit x={100} y={510} size={76} parts={[[T`30 =`, wd(scene, 0, 'thirty')], [T`2`, wd(scene, 0, 'two')], [T`\times 3`, wd(scene, 0, 'three')], [T`\times 5`, wd(scene, 0, 'five')]]} />
    <Chip x={100} y={650} start={wd(scene, 0, 'two', 1)} color={RED} soft size={48}>✗ multiple of 2</Chip>
    <Chip x={610} y={650} start={wd(scene, 0, 'three', 1)} color={RED} soft size={48}>✗ multiple of 3</Chip>
    <Chip x={1120} y={650} start={wd(scene, 0, 'five', 1)} color={RED} soft size={48}>✗ multiple of 5</Chip>
    <Chip x={100} y={750} start={wd(scene, 1, 'perfect')} color={RED} soft size={48}>✗ perfect square</Chip>
  </>
);

const Pause: SceneComponent = ({ scene }) => (
  <>
    <QCard w={1240} sz={48} y={170} />
    <ChoiceRow x={60} y={440} size={48} />
    <TickRow gx={60} gy={620} sc={0.5} />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

// ---------- solution 1: the first block ----------
const GX = 260, GY = 200, CS = 110;
const SURV = [1, 7, 11, 13, 17, 19, 23, 29];
const Block: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const tE = wd(scene, 1, 'evens'), tT = wd(scene, 1, 'three'), tF = wd(scene, 1, 'five');
  const ringW = ['one', 'seven', 'eleven', 'thirteen', 'seventeen', 'nineteen', 'twenty-three', 'twenty-nine'].map((w) => wd(scene, 2, w));
  const cross = (n: number): [number, string] | null => {
    if (n % 2 === 0) return [tE + (n / 2 - 1) * 1.5, MET];
    if (n % 3 === 0) return [tT + ((n - 3) / 6) * 4, VIO];
    if (n % 5 === 0) return [tF + ((n - 5) / 20) * 6, AMB];
    return null;
  };
  return (
    <>
      <Label x={1390} y={200} start={wd(scene, 0, 'first')} size={60} weight={900}>Block 1: 1 to 30</Label>
      {Array.from({ length: 30 }, (_, k) => {
        const n = k + 1;
        const cx = GX + (k % 6) * CS, cy = GY + Math.floor(k / 6) * CS;
        const t0 = wd(scene, 0, 'make') + k * 2.4;
        const cr = cross(n);
        const crossed = cr !== null && f >= cr[0];
        const si = SURV.indexOf(n);
        const ringed = si >= 0 && f >= ringW[si];
        const p = cr ? ease(f, cr[0], 10) : 0;
        return (
          <div key={n} style={{ position: 'absolute', left: cx + 4, top: cy + 4, width: CS - 8, height: CS - 8, boxSizing: 'border-box', borderRadius: 18, background: ringed ? LEAF : '#fff',
            border: `${ringed ? 8 : 4}px solid ${ringed ? GRN : '#cfd4e2'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900,
            color: crossed ? MET : C.ink, opacity: ease(f, t0, 8) * (crossed ? 0.75 : 1), transform: ringed ? `scale(${1 + 0.08 * Math.sin(Math.PI * Math.min(1, (f - ringW[si]) / 14))})` : 'none' }}>
            {n}
            {cr && p > 0 && (
              <svg width={CS - 8} height={CS - 8} style={{ position: 'absolute', left: 0, top: 0 }}>
                <line x1={12} y1={CS - 20} x2={12 + (CS - 40) * p} y2={CS - 20 - (CS - 40) * p} stroke={cr[1]} strokeWidth={9} strokeLinecap="round" />
              </svg>
            )}
          </div>
        );
      })}
      <Chip x={1030} y={330} start={wd(scene, 1, 'evens')} color={MET} soft size={48}>evens</Chip>
      <Chip x={1030} y={430} start={wd(scene, 1, 'multiples')} color={VIO} soft size={48}>multiples of 3</Chip>
      <Chip x={1030} y={530} start={wd(scene, 1, 'multiples', 1)} color={AMB} soft size={48}>multiples of 5</Chip>
      <Chip x={1390} y={690} center start={wd(scene, 2, 'eight')} color={GRN} size={72}>8 numbers</Chip>
    </>
  );
};

// ---------- solution 1: repeat the block ----------
const Rep: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const jump = wd(scene, 0, 'thirty');
  const cols = [560, 960, 1360];
  const cell = (cx: number, y: number, n: string, start: number, key: string) => (
    <div key={key} style={{ position: 'absolute', left: cx - 100, top: y, width: 200, height: 110, boxSizing: 'border-box', borderRadius: 20, background: LEAF, border: `8px solid ${GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 64, fontWeight: 900,
      opacity: ease(f, start, 8), transform: `scale(${Math.min(1.06, pop(f, start))})` }}>{n}</div>
  );
  const bT = [wd(scene, 0, 'thirty-one'), wd(scene, 0, 'thirty-seven'), wd(scene, 0, 'forty-one')];
  const fill = (k: number) => wd(scene, 2, 'ten') + k * 7;
  const BX = 140, BW = 164;
  return (
    <>
      <Win from={0} to={L2}>
        {[1, 7, 11].map((n, i) => cell(cols[i], 220, String(n), 0, `a${n}`))}
        {cols.map((cx, i) => (
          <div key={i} style={{ opacity: ease(f, jump + i * 3, 10) }}>
            <svg style={{ position: 'absolute', left: 0, top: 0 }} width={1920} height={1080}>
              <line x1={cx} y1={345} x2={cx} y2={430} stroke={MET} strokeWidth={8} strokeLinecap="round" />
              <polygon points={`${cx},448 ${cx - 16},424 ${cx + 16},424`} fill={MET} />
            </svg>
            <div style={{ position: 'absolute', left: cx + 26, top: 360, fontSize: 52, fontWeight: 900, color: MET }}>+30</div>
          </div>
        ))}
        {['31', '37', '41'].map((n, i) => cell(cols[i], 452, n, bT[i], `b${n}`))}
        <Chip x={960} y={640} center start={wd(scene, 0, 'same')} color={GRN} soft size={60}>the same pattern!</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={210} center size={84} parts={[[T`n \to n + 30`, wd(scene, 1, 'adding')]]} />
        <Chip x={420} y={420} center start={wd(scene, 1, 'two')} color={VIO} soft size={56}>÷ 2: same</Chip>
        <Chip x={960} y={420} center start={wd(scene, 1, 'three')} color={VIO} soft size={56}>÷ 3: same</Chip>
        <Chip x={1500} y={420} center start={wd(scene, 1, 'five')} color={VIO} soft size={56}>÷ 5: same</Chip>
        <Chip x={960} y={600} center start={wd(scene, 1, 'each')} color={GRN} size={64}>same result</Chip>
      </Win>
      <Win from={L3} to={INF}>
        <EqSplit x={960} y={180} center size={72} parts={[[T`300 \div 30 =`, L3 + 2], [T`10`, wd(scene, 2, 'ten')]]} />
        <EqSplit x={960} y={290} center size={72} parts={[[T`10 \times`, wd(scene, 2, 'ten', 1)], [T`8`, wd(scene, 2, 'eight')], [T`= 80`, wd(scene, 3, 'eighty')]]} lastColor={OK} />
        {Array.from({ length: 10 }, (_, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: BX + k * BW, top: 440, width: BW, height: 110, boxSizing: 'border-box', border: '5px solid #cfd4e2', background: f >= fill(k) ? 'rgba(12,194,129,0.18)' : '#fff', opacity: 1 }} />
            {f >= wd(scene, 2, 'eight') + k * 3 && (
              <div style={{ position: 'absolute', left: BX + k * BW + BW / 2 - 36, top: 462, width: 72, height: 66, borderRadius: 33, background: GRN, color: '#fff', fontSize: 52, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${Math.min(1.1, pop(f, wd(scene, 2, 'eight') + k * 3))})` }}>8</div>
            )}
          </div>
        ))}
        <Label x={BX + BW} y={570} start={wd(scene, 2, 'thirty')} size={52} color={MET}>30</Label>
        <Label x={BX + 10 * BW} y={570} start={L3 + 2} size={52} color={MET}>300</Label>
        <Chip x={960} y={690} center start={wd(scene, 3, 'no')} color={GRN} size={60}>share nothing with 30</Chip>
      </Win>
    </>
  );
};

// ---------- solution 1: the squares ----------
const Squares: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3);
  const gx = (i: number) => 450 + i * 150;
  const sqT = [wd(scene, 4, 'one'), wd(scene, 4, 'forty-nine') + 34, wd(scene, 4, 'twenty-one'), wd(scene, 4, 'sixty-nine'), wd(scene, 4, 'eighty-nine', 0) + 8];
  const rootW = ['one', 'seven', 'eleven', 'thirteen', 'seventeen'].map((w, i) => wd(scene, 3, w));
  return (
    <>
      <Label x={960} y={165} start={wd(scene, 0, 'squares')} size={72} weight={900}>Squares</Label>
      <Win from={0} to={L3}>
        <Chip x={960} y={285} center start={wd(scene, 0, 'square')} color={VIO} soft size={50}>square shares with 30 exactly when its root does</Chip>
      </Win>
      <Win from={L2} to={L3}>
        <EqSplit x={960} y={410} center size={84} parts={[[T`7`, wd(scene, 1, 'seven')], [T`\times 7`, wd(scene, 1, 'times')], [T`= 49`, wd(scene, 1, 'forty-nine')]]} />
        <Chip x={720} y={560} center start={wd(scene, 1, 'two')} color={GRN} soft size={50}>no 2, 3, 5</Chip>
        <Chip x={1200} y={560} center start={wd(scene, 1, 'none')} color={GRN} soft size={50}>no 2, 3, 5</Chip>
      </Win>
      <Win from={L3} to={L4}>
        <EqSplit x={960} y={290} center size={84} color={OK} parts={[[T`17^2 =`, wd(scene, 2, 'squared')], [T`289`, wd(scene, 2, 'eighty-nine')], [T`\le 300`, wd(scene, 2, 'eighty-nine') + 8]]} />
        <EqSplit x={960} y={450} center size={84} color={RED} parts={[[T`18^2 =`, wd(scene, 2, 'squared', 1)], [T`324`, wd(scene, 2, 'twenty-four')], [T`> 300`, wd(scene, 2, 'too')]]} />
      </Win>
      <Win from={L4} to={INF}>
        {SURV.map((n, i) => {
          const gold = i < 5;
          const dim = !gold && f >= wd(scene, 3, 'fit') ? 0.3 : 1;
          const gT = gold ? rootW[i] : INF;
          return (
            <div key={n} style={{ position: 'absolute', left: gx(i) - 56, top: 270, width: 112, height: 112, boxSizing: 'border-box', borderRadius: '50%', background: LEAF, border: `8px solid ${f >= gT ? GOLD : GRN}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 52, fontWeight: 900, opacity: dim * ease(f, L4 + 4 + i * 3, 8), transform: `scale(${f >= gT ? 1 + 0.12 * Math.sin(Math.PI * Math.min(1, (f - gT) / 14)) : 1})`, boxShadow: f >= gT ? `0 0 0 6px ${GOLD_SOFT}` : 'none' }}>{n}</div>
          );
        })}
        <Chip x={960} y={730} center start={wd(scene, 3, 'five', 0)} color={GOLD} size={64}>5 squares</Chip>
        {[1, 49, 121, 169, 289].map((sq, i) => (
          <div key={sq} style={{ opacity: ease(f, sqT[i], 8), transform: `translateY(${(1 - ease(f, sqT[i], 12)) * -40}px)` }}>
            <div style={{ position: 'absolute', left: gx(i) - 6, top: 395, width: 12, height: 160, background: GOLD, borderRadius: 4 }} />
            <div style={{ position: 'absolute', left: gx(i) - 66, top: 560, width: 132, height: 100, boxSizing: 'border-box', borderRadius: 20, border: `7px solid ${GOLD}`, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 56, fontWeight: 900 }}>{sq}</div>
          </div>
        ))}
      </Win>
    </>
  );
};

// ---------- solution 1: the answer ----------
const Answer: SceneComponent = ({ scene }) => {
  const end = endOf(scene, 1);
  return (
    <>
      <EqSplit x={960} y={300} center size={130} parts={[[T`80`, wd(scene, 0, 'eighty')], [T`-`, wd(scene, 0, 'minus')], [T`5`, wd(scene, 0, 'five')], [T`= 75`, at(scene, 1) + 2]]} lastColor={OK} />
      <ChoiceRow x={470} y={620} size={64} greenAt={end} />
      <Confetti x={1560} y={470} start={end} seed={5} />
      <Badge x={1620} y={430} value="75" start={end} />
      <Chime start={end} />
    </>
  );
};

// ---------- solution 2: keep a fraction ----------
const Sol2: SceneComponent = ({ scene }) => {
  const L6 = at(scene, 5);
  const R = [230, 390, 550, 715];
  return (
    <>
      <Label x={960} y={165} start={wd(scene, 0, 'keep')} size={64} weight={900} color={VIO}>Keep a fraction</Label>
      <EqSplit x={120} y={R[0]} size={56} parts={[[T`300 \times \dfrac{1}{2} =`, wd(scene, 1, 'three')], [T`150`, wd(scene, 1, 'fifty')]]} />
      <Chip x={800} y={R[0] + 6} start={wd(scene, 1, 'odd')} color={VIO} soft size={50}>odd</Chip>
      <EqSplit x={120} y={R[1]} size={56} parts={[[T`150 \times \dfrac{2}{3} =`, wd(scene, 2, 'two')], [T`100`, wd(scene, 2, 'one', 1)]]} />
      <Chip x={800} y={R[1] + 6} start={wd(scene, 2, 'multiple')} color={VIO} soft size={50}>not ÷ 3</Chip>
      <EqSplit x={120} y={R[2]} size={56} parts={[[T`100 \times \dfrac{4}{5} =`, wd(scene, 3, 'four')], [T`80`, wd(scene, 3, 'eighty')]]} />
      <Chip x={800} y={R[2] + 6} start={wd(scene, 3, 'multiple')} color={VIO} soft size={50}>not ÷ 5</Chip>
      <EqSplit x={120} y={R[3]} size={56} parts={[[T`80 - 5 =`, wd(scene, 4, 'five')], [T`75`, wd(scene, 4, 'seventy-five')]]} lastColor={OK} />
      <Card x={1100} y={300} w={720} h={340} start={L6} color={VIO} />
      <Label x={1460} y={330} start={L6 + 6} size={56} weight={900} color={VIO}>When to use it</Label>
      <Label x={1460} y={420} w={640} start={wd(scene, 5, 'range')} size={56} weight={800}>the range is whole blocks of 30</Label>
    </>
  );
};

// ---------- traps ----------
const Traps: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L2 = at(scene, 1), L3 = at(scene, 2), L4 = at(scene, 3), L5 = at(scene, 4), L6 = at(scene, 5);
  const hdr = (val: string, s: number, e: number) => (
    <Chip x={150} y={185} start={s} end={e} color={RED} size={60}>{val}</Chip>
  );
  const BX = 150, BW = 150;
  const noSq = [2, 3, 6, 7, 8];
  const hasSq = [0, 1, 4, 5, 9];
  const dropAt = (k: number) => wd(scene, 4, 'spread') + noSq.indexOf(k) * 4;
  return (
    <>
      <Card x={100} y={165} w={1700} h={650} start={0} />
      {hdr('76', 0, L3)}
      {hdr('80', L3, L4)}
      {hdr('70', L4, L6)}
      {hdr('90', L6, INF)}
      {/* 76 */}
      <Ticket x={150} y={310} w={230} h={140} num="1" start={wd(scene, 0, 'one')} end={L3} ring fs={80} />
      <Label x={450} y={330} center={false} size={56} color={GOLD} start={wd(scene, 0, 'square')} end={L3}>a square!</Label>
      <EqSplit x={150} y={470} end={L3} size={72} parts={[[T`1`, wd(scene, 0, 'one', 1)], [T`\times 1`, wd(scene, 0, 'times')], [T`= 1`, wd(scene, 0, 'is', 2)]]} />
      <EqSplit x={150} y={610} end={L3} size={72} parts={[[T`80`, wd(scene, 1, 'eighty')], [T`- 4`, wd(scene, 1, 'minus')], [T`= 76`, wd(scene, 1, 'seventy-six')]]} />
      <Chip x={800} y={618} start={wd(scene, 1, 'only')} end={L3} color={AMB} soft size={50}>only 4 squares</Chip>
      <Strike x={140} y={650} w={330} start={wd(scene, 1, 'gives')} end={L3} />
      {/* 80 */}
      <EqSplit x={150} y={300} end={L4} size={110} parts={[[T`80`, wd(scene, 2, 'eighty')]]} />
      <Ticket x={470} y={300} w={190} h={120} num="1" ring dim={0.7} fs={70} start={wd(scene, 2, 'one')} end={L4} />
      <Ticket x={720} y={300} w={190} h={120} num="49" ring dim={0.7} fs={70} start={wd(scene, 2, 'forty-nine')} end={L4} />
      <Label x={950} y={310} center={false} size={90} color={C.muted} start={wd(scene, 2, 'others')} end={L4}>…</Label>
      <Chip x={150} y={520} start={wd(scene, 2, 'squares')} end={L4} color={RED} soft size={56}>squares still inside</Chip>
      {/* 70 */}
      <Win from={L4} to={L6}>
        {Array.from({ length: 10 }, (_, k) => (
          <div key={k}>
            <div style={{ position: 'absolute', left: BX + k * BW, top: 430, width: BW, height: 90, boxSizing: 'border-box', border: '5px solid #cfd4e2', background: k === 2 && f >= wd(scene, 4, 'sixty-one') ? 'rgba(245,159,10,0.2)' : '#fff' }} />
            {(() => {
              const gone = noSq.includes(k) && f >= dropAt(k);
              const t = noSq.includes(k) ? dropAt(k) : INF;
              const s0 = wd(scene, 3, 'ten') + k * 4;
              const o = f < s0 ? 0 : noSq.includes(k) ? 1 - ease(f, t, 10) : 1;
              return (!gone || o > 0) ? (
                <div style={{ position: 'absolute', left: BX + k * BW, top: 360 + (noSq.includes(k) ? ease(f, t, 10) * 40 : 0), width: BW, textAlign: 'center', fontSize: 56, fontWeight: 900, color: RED, opacity: o * ease(f, s0, 6) }}>−1</div>
              ) : null;
            })()}
            {hasSq.includes(k) && f >= wd(scene, 4, 'squares') + hasSq.indexOf(k) * 3 && (
              <div style={{ position: 'absolute', left: BX + k * BW + BW / 2 - 28, top: 450, width: 56, height: 56, borderRadius: 28, background: GOLD, transform: `scale(${Math.min(1.1, pop(f, wd(scene, 4, 'squares') + hasSq.indexOf(k) * 3))})` }} />
            )}
          </div>
        ))}
        <Label x={BX} y={540} start={wd(scene, 3, 'blocks')} size={52} color={MET}>1</Label>
        <Label x={BX + 10 * BW} y={540} start={wd(scene, 3, 'blocks')} size={52} color={MET}>300</Label>
        <Label x={BX + 2 * BW + BW / 2} y={540} start={wd(scene, 4, 'sixty-one')} size={52} color={AMB}>61 to 90</Label>
        <Label x={BX + 2 * BW + BW / 2} y={605} start={wd(scene, 4, 'no', 0)} size={52} color={RED}>no square</Label>
        <EqSplit x={150} y={690} size={72} parts={[[T`80`, wd(scene, 3, 'eighty')], [T`- 10`, wd(scene, 3, 'minus')], [T`= 70`, wd(scene, 3, 'ten', 1)]]} color={f >= wd(scene, 4, 'holds') ? MET : C.ink} />
        <Chip x={900} y={698} start={wd(scene, 4, 'holds')} color={RED} soft size={50}>✗ not one per block</Chip>
      </Win>
      {/* 90 */}
      <EqSplit x={150} y={300} size={110} parts={[[T`90`, wd(scene, 5, 'ninety')], [T`> 80`, wd(scene, 5, 'eighty')]]} />
      <Chip x={150} y={500} start={wd(scene, 5, 'pass')} color={RED} soft size={56}>more than pass the factor test</Chip>
    </>
  );
};

// ---------- variant ----------
const Variant: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={56}>Your turn!</Chip>
    <VCard w={1800} sz={56} y={270} m1={wd(scene, 0, 'one')} m2={wd(scene, 0, 'forty-two')} m3={wd(scene, 1, 'not')} />
    <TickRow gx={492} gy={600} sc={0.6} last="210" />
  </>
);
const Pause2: SceneComponent = ({ scene }) => (
  <>
    <Chip x={60} y={175} start={0} color={GRN} size={50}>Your turn!</Chip>
    <VCard w={1240} sz={48} y={260} />
    <TickRow gx={100} gy={620} sc={0.6} last="210" />
    <Countdown scene={scene} seconds={5} x={1600} y={590} tick={TICK} />
  </>
);

const VarAnswer: SceneComponent = ({ scene }) => {
  const f = useCurrentFrame();
  const L3 = at(scene, 2), L5 = at(scene, 4);
  const end = endOf(scene, 5);
  const rootsT = ['one', 'five', 'eleven', 'thirteen'].map((w) => wd(scene, 3, w));
  return (
    <>
      <Win from={0} to={L5}>
        <EqSplit x={100} y={170} size={56} parts={[[T`42 =`, wd(scene, 0, 'forty-two')], [T`2`, wd(scene, 0, 'two')], [T`\times 3`, wd(scene, 0, 'three')], [T`\times 7`, wd(scene, 0, 'seven')]]} />
        <EqSplit x={100} y={250} size={56} parts={[[T`210 \div 42 =`, wd(scene, 0, 'two', 1)], [T`5`, wd(scene, 0, 'five')]]} />
        <EqSplit x={100} y={340} size={56} parts={[[T`210 \times \dfrac{1}{2} =`, wd(scene, 1, 'half')], [T`105`, wd(scene, 1, 'one')]]} />
        <EqSplit x={100} y={500} size={56} parts={[[T`105 \times \dfrac{2}{3} =`, wd(scene, 1, 'two')], [T`70`, wd(scene, 1, 'seventy')]]} />
        <EqSplit x={100} y={660} size={56} parts={[[T`70 \times \dfrac{6}{7} =`, wd(scene, 1, 'six')], [T`60`, wd(scene, 1, 'sixty')]]} />
        <EqSplit x={1000} y={230} size={64} color={OK} parts={[[T`14^2 =`, wd(scene, 2, 'fourteen')], [T`196`, wd(scene, 2, 'ninety-six')], [T`\le 210`, wd(scene, 2, 'ninety-six') + 8]]} />
        <EqSplit x={1000} y={350} size={64} color={RED} parts={[[T`15^2 =`, wd(scene, 2, 'fifteen')], [T`225`, wd(scene, 2, 'twenty-five')], [T`> 210`, wd(scene, 2, 'too')]]} />
        {[1, 5, 11, 13].map((n, i) => (
          <div key={n} style={{ position: 'absolute', left: 1030 + i * 140, top: 470, width: 112, height: 112, boxSizing: 'border-box', borderRadius: '50%', background: '#fff', border: `8px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 52, fontWeight: 900,
            opacity: ease(f, rootsT[i], 8), transform: `scale(${Math.min(1.1, pop(f, rootsT[i]))})` }}>{n}</div>
        ))}
        <Chip x={1000} y={620} start={wd(scene, 3, 'no')} color={GRN} soft size={50}>no 2, 3, 7</Chip>
        <Chip x={1000} y={720} start={wd(scene, 3, 'four', 0)} color={GOLD} size={56}>4 squares</Chip>
      </Win>
      <Win from={L5} to={INF}>
        <EqSplit x={960} y={290} center size={130} parts={[[T`60`, wd(scene, 4, 'sixty')], [T`-`, wd(scene, 4, 'minus')], [T`4`, wd(scene, 4, 'four')], [T`= 56`, at(scene, 5) + 2]]} lastColor={OK} />
        <Confetti x={1560} y={470} start={end} seed={9} />
        <Badge x={1560} y={470} value="56" start={end} />
      </Win>
      <Chime start={end} />
    </>
  );
};

// ---------- recap ----------
const Recap: SceneComponent = ({ scene }) => {
  const L3 = at(scene, 2);
  return (
    <>
      <Label x={960} y={240} start={wd(scene, 0, 'count')} end={L3} size={74} weight={900}>Count one block</Label>
      <Label x={960} y={350} start={wd(scene, 0, 'multiply')} end={L3} size={74} weight={900} color={GRN}>× number of blocks</Label>
      <Chip x={960} y={520} center start={wd(scene, 1, 'special')} end={L3} color={RED} soft size={64}>− special cases</Chip>
      <Label x={960} y={640} start={wd(scene, 1, 'like')} end={L3} size={56} weight={800} color={C.muted}>(like squares)</Label>
      <SignOff start={at(scene, 2, 0.1)} text="See you at the next draw!" />
    </>
  );
};

const SCENES: Record<string, SceneComponent> = {
  intro: Intro,
  question: Question,
  asked: Asked,
  try1: Pause,
  'sol1-block': Block,
  'sol1-repeat': Rep,
  'sol1-squares': Squares,
  'sol1-answer': Answer,
  sol2: Sol2,
  traps: Traps,
  variant: Variant,
  try2: Pause2,
  'variant-answer': VarAnswer,
  recap: Recap,
};

export const Video: React.FC<{ timeline: Timeline | null }> = ({ timeline }) =>
  timeline ? <Explainer timeline={timeline} scenes={SCENES} badge="AMC 8-style · Level 5" /> : null;

// YouTube thumbnail (`<slug>-thumb`): the fanned raffle tickets. No answer, no choices, no hint numbers.
export const Thumb: React.FC = () => (
  <ThumbFrame chip="AMC 8 Practice" lines={['Lucky', <span key="u" style={{ color: RED }}>Tickets?</span>]}>
    <div style={{ position: 'relative', width: 660, height: 560 }}>
      <Ticket x={0} y={10} w={380} h={170} num="1" rot={-8} still fs={110} />
      <Ticket x={250} y={130} w={380} h={170} num="2" rot={5} still fs={110} />
      <Ticket x={10} y={250} w={380} h={170} num="3" rot={-4} still fs={110} />
      <Ticket x={250} y={380} w={380} h={170} num="300" rot={7} still fs={110} />
    </div>
  </ThumbFrame>
);

export type { Scene };
void interpolate;
void clamp;
